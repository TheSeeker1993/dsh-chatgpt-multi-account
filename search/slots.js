import { createHash, randomUUID } from 'node:crypto'
import { isIP } from 'node:net'
import { accountIdentity, LEGACY_KEY } from '../multi/accounts.js'

const idPattern = /^[a-zA-Z0-9_-]{1,160}$/
const generationPattern = /^[a-zA-Z0-9_-]{16,128}$/
const issue = code => Object.assign(new Error(code), { code })
const revoked = () => { throw issue('SEARCH_SLOT_REVOKED') }
const slotName = id => `chatgpt:${id}`
const label = (account, generation) => createHash('sha256').update(JSON.stringify([account, generation])).digest('hex').slice(0, 8)

// Only project the structured public fields consumed by Gateway 1.9. Never
// forward model prose, the raw source, URL credentials, fragments or local links.
function publicSource(source) {
  const raw = source?.url
  if (typeof raw !== 'string' || raw.length > 4096 || /[\s<>"`\\\x00-\x1f]/.test(raw)) return
  try {
    const url = new URL(raw), host = url.hostname.replace(/\.$/, '')
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port || isIP(host)
      || !/^(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}$/.test(host)
      || /(?:^|\.)(?:local|localhost|home|localdomain|internal|corp|lan|test|invalid|onion|arpa|nip\.io|sslip\.io|localtest\.me)$/.test(host)) return
    url.hash = ''
    if (url.href.length > 4096 || /token|secret|signature|api[-_]?key|authorization|password|credential|sessionid|cookie|bearer|[?&](?:key|sig|auth|code|access|jwt|pass|session)=|\bsk-[a-z0-9_-]{8}|[\x00-\x1f<>]/i.test(decodeURIComponent(url.pathname + url.search))) return
    const result = { url: url.href }
    const title = source.title
    if (typeof title === 'string' && title.trim() && title.length <= 4096 && !/[<>\x00-\x1f\u202a-\u202e\u2066-\u2069]|(?:javascript|data|file|https?):|bearer\s|cookie:|(?:token|secret|password|authorization|api[-_]?key)\s*[:=]|\bsk-[a-z0-9_-]{8}|\b(?:localhost|(?:\d{1,3}\.){3}\d{1,3})\b/i.test(title)) result.title = title.slice(0, 300)
    return result
  } catch { return undefined }
}

function valid(input) {
  return typeof input.account === 'string' && /^chatgpt:[a-zA-Z0-9_-]{1,160}$/.test(input.account)
    && typeof input.generation === 'string' && generationPattern.test(input.generation)
    && typeof input.query === 'string' && input.query.length <= 4000 && input.query.trim() && !/[\x00-\x1f\x7f]/.test(input.query)
    && Number.isInteger(input.maxResults) && input.maxResults >= 1 && input.maxResults <= 10
    && Number.isInteger(input.budgetMs) && input.budgetMs >= 1 && input.budgetMs <= 28000
}

function errorCode(error, signal) {
  if (signal?.aborted) return signal.reason?.name === 'TimeoutError' ? 'TIMEOUT' : 'ABORTED'
  switch (error?.code) {
    case 'ACCOUNT_BUSY': case 'SEARCH_HTTP_429': return 'LIMIT'
    case 'SEARCH_TIMEOUT': case 'SEARCH_HTTP_408': return 'TIMEOUT'
    case 'SEARCH_ABORTED': return 'ABORTED'
    case 'SEARCH_NOT_EXECUTED': return 'UNCONFIRMED'
    case 'PLUGIN_STOPPED': case 'MODEL_UNAVAILABLE': return 'OFFLINE'
    case 'ACCOUNT_NOT_FOUND': case 'ACCOUNT_SIGNED_OUT': case 'LOGIN_IN_PROGRESS':
    case 'SEARCH_SLOT_REVOKED': case 'SEARCH_HTTP_401': case 'SEARCH_HTTP_403': return 'REVOKED'
    default: return 'FAILED'
  }
}

function principal(id, grant) {
  if (grant?.type !== 'oauth' || typeof grant.accountId !== 'string' || !grant.accountId || typeof grant.access !== 'string' || !grant.access) return
  return accountIdentity(id, grant.accountId)
}
function usable(expires, renewable) {
  return Number.isFinite(expires) && (expires > Date.now() + 300_000 || renewable)
}
const renewable = grant => typeof grant?.refresh === 'string' && !!grant.refresh

/** Local, not Remote. Only the Gateway knows its user's allowlist. It pins the
 * full hash; the eight-character label is for matching the two settings pages. */
export function createSlotSearch(accounts, table, hosted) {
  const current = new Map(), pending = new Map(), active = new Set()
  const invalidated = new Set(), retries = new Map(), shutdown = new AbortController()
  let closed = false

  // Capture each update immediately; serialize publication per slot. Processing
  // A -> B -> A in order prevents reviving A's old permission. Token rotation
  // for the same issuer, renaming and a normal Host restart preserve it.
  function refresh(id, attempt = 0) {
    if (closed || !idPattern.test(id)) return
    clearTimeout(retries.get(id)); retries.delete(id)
    const present = accounts.accounts.get(id) && !accounts.removing.has(id)
    const observation = present ? accounts.recordStore(id).readRecord().then(record => {
      const grant = record?.kind === 'grant' ? record.payload : undefined
      return { identity: principal(id, grant), expires: grant?.expires, renewable: renewable(grant) }
    }, () => null) : Promise.resolve({})
    const task = Promise.resolve(pending.get(id)).then(async () => {
      const next = await observation
      if (closed) return
      if (!next) throw issue('OFFLINE')
      let row = table.get(id)
      if (!next.identity) {
        current.delete(id)
        if (row) await table.delete(id)
        invalidated.delete(id)
        return
      }
      if (invalidated.has(id) || row?.identity !== next.identity) {
        row = { identity: next.identity, generation: randomUUID() }
        await table.put(id, row)
      }
      invalidated.delete(id)
      if (!closed) current.set(id, { ...row, expires: next.expires, renewable: next.renewable })
    }).catch(async () => {
      // Unknown identity may hide a replacement. Never re-publish the previous
      // permission after an unreadable record or a failed generation write.
      current.delete(id); invalidated.add(id)
      try { await table.delete(id) } catch { /* Remain unavailable. */ }
      if (!closed && pending.get(id) === task && attempt < 3) {
        const timer = setTimeout(() => refresh(id, attempt + 1), 1000 * 5 ** attempt)
        timer.unref?.(); retries.set(id, timer)
      }
    }).finally(() => {
      if (pending.get(id) === task) pending.delete(id)
    })
    pending.set(id, task)
    return task
  }
  function changed(key) {
    const prefix = 'dsh-gpt-link/account-'
    if (key === LEGACY_KEY) return refresh('legacy')
    if (typeof key === 'string' && key.startsWith(prefix)) {
      const id = key.slice(prefix.length)
      if (id !== 'legacy' && idPattern.test(id) && (accounts.accounts.get(id) || current.has(id))) return refresh(id)
    }
  }
  function ready(id, row) {
    return !closed && !accounts.closed && !!row && usable(row.expires, row.renewable) && !pending.has(id) && !!accounts.accounts.get(id)
      && !accounts.removing.has(id) && !accounts.authorizing.has(id) && !accounts.isAuthorizing(id)
  }
  function listSlots() {
    if (closed || accounts.closed) return []
    const result = []
    for (const [id] of accounts.accounts.entries()) {
      const row = current.get(id)
      if (!row || accounts.removing.has(id)) continue
      result.push({ account: slotName(id), generation: row.generation, ready: ready(id, row) })
      if (result.length === 128) break
    }
    return result
  }

  function binding(id, generation, deadline) {
    function assertCurrent() {
      if (performance.now() >= deadline) throw issue('SEARCH_TIMEOUT')
      const row = current.get(id)
      if (row?.generation !== generation || !ready(id, row)) revoked()
      return row.identity
    }
    function check(grant) {
      if (principal(id, grant) !== assertCurrent() || !usable(grant.expires, renewable(grant))) revoked()
      return grant
    }
    return {
      source: publicSource,
      assertCurrent,
      acquire(signal) {
        return accounts.exclusive(async () => {
          signal.throwIfAborted()
          assertCurrent()
          if (active.has(id)) throw issue('ACCOUNT_BUSY')
          const lease = await accounts.reserveAccount(undefined, id)
          try {
            signal.throwIfAborted()
            if (lease.replayIdentity !== assertCurrent()) revoked()
            active.add(id)
            return { accountId: id, release() { active.delete(id); lease.release() } }
          } catch (error) { lease.release(); throw error }
        })
      },
      guard(store) {
        return {
          list: store.list,
          delete: async () => revoked(),
          read: async (...args) => check(await store.read(...args)),
          async modify(provider, mutate, options) {
            // Check before the native refresh, not during persistence of an
            // already rotated grant. Its update event may still be pending.
            const result = await store.modify(provider, grant => mutate(check(grant)), options)
            await pending.get(id)
            return check(result)
          },
        }
      },
      async verify(headers) {
        const record = await accounts.recordStore(id).readRecord()
        if (record?.kind !== 'grant') revoked()
        const grant = check(record.payload)
        if (headers) {
          const wire = new Headers(headers)
          if (wire.get('chatgpt-account-id') !== grant.accountId || wire.get('authorization') !== `Bearer ${grant.access}`) revoked()
        }
      },
    }
  }
  async function searchSlot(input, signal) {
    if (closed) throw issue('OFFLINE')
    if (!input || !(signal instanceof AbortSignal)) throw issue('INVALID')
    const { account, generation, query, maxResults, budgetMs } = input
    const request = { account, generation, query, maxResults, budgetMs }
    if (!valid(request) || Object.keys(input).some(key => !Object.hasOwn(request, key))) throw issue('INVALID')
    const slot = binding(account.slice(8), generation, performance.now() + budgetMs)
    try {
      const result = await hosted.searchBound(request, AbortSignal.any([signal, shutdown.signal]), slot)
      signal.throwIfAborted()
      slot.assertCurrent()
      return { account, generation, completed: result.completed, sources: result.sources, truncated: result.truncated }
    } catch (error) { throw issue(errorCode(error, signal)) }
  }
  return {
    api: { version: 1, listSlots, searchSlot },
    changed,
    async initialize() { await Promise.all([...accounts.accounts.entries()].map(([id]) => refresh(id))) },
    labels() { return new Map(listSlots().filter(slot => slot.ready).map(({ account, generation }) => [account.slice(8), label(account, generation)])) },
    async dispose() {
      closed = true; shutdown.abort(); current.clear()
      for (const timer of retries.values()) clearTimeout(timer)
      retries.clear(); await Promise.allSettled([...pending.values()])
    },
  }
}

export async function installSlotSearch(ctx, accounts, hosted) {
  const { defineDomain, domainTable } = await ctx.loader.import('@deepseek-ai/dsh-storage-domain')
  const { z } = await ctx.loader.import('zod')
  const domain = await ctx.storageDomain.open(defineDomain({ name: 'chatgpt_search_slots', version: 1, tables: {
    bindings: domainTable(z.object({ identity: z.string().regex(/^[a-f0-9]{64}$/), generation: z.string().regex(generationPattern) })),
  } }))
  const directory = createSlotSearch(accounts, domain.table('bindings'), hosted)
  ctx.effect(() => async () => { await directory.dispose(); await domain.close() }, 'chatgptSlotSearch: bindings')
  ctx.on('credentials/record-updated', directory.changed)
  await directory.initialize()
  ctx.provide('chatgptSlotSearch', directory.api)
  accounts.searchSlotLabels = directory.labels
}
