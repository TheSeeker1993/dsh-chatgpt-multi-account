import { createHash } from 'node:crypto'
import { QuotaReader } from '../lib/service.js'
import { observeRetryAfter, refreshFailure } from './refresh-errors.js'

const PROVIDER = 'openai-codex'
const AHEAD = 5 * 60_000 // pi-ai's native minimum OAuth validity window
const fail = code => { throw Object.assign(new Error(code), { code }) }
const empty = message => ({ status: message === 'quota-signed-out' ? 'logged-out' : 'query-failed', freshness: 'empty', fetchedAt: null, message, planType: null, windows: [] })
const fingerprint = grant => createHash('sha256').update(JSON.stringify([grant?.accountId, grant?.access, grant?.refresh, grant?.expires])).digest('hex')
const needsLogin = reason => ['revoked', 'missing'].includes(reason)
const rejected = problem => fail(needsLogin(problem.reason) ? 'QUOTA_REAUTH_REQUIRED' : 'QUOTA_REFRESH_FAILED')
const readError = () => ({ stage: 'credentials', reason: 'read', status: null, attempt: 1, retryAt: null })

// credentials-local queues every record on a single document. DSH cannot
// dequeue a waiter. It can still be cancelled safely *before* mutate begins:
// even if DSH invokes the queued callback later it will refuse to write.
function waitForLock(store, provider, mutate, signal) {
  if (!signal) return store.modify(provider, mutate)
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    const cancel = () => reject(signal.reason)
    const detach = () => signal.removeEventListener('abort', cancel)
    signal.addEventListener('abort', cancel, { once: true })
    store.modify(provider, current => {
      detach()
      signal.throwIfAborted()
      return mutate(current)
    }).then(resolve, reject).finally(detach)
  })
}

/** Share the native modify lock, failure state and retry policy across quota,
 * model dispatch and search. Login is the only writer allowed to replace identity. */
export function createAccountQuotaReader({ accounts, id, createModels, openaiCodexProvider, cacheTtlMs,
  fetch, now = Date.now, failureCooldownMs = 10_000, timeoutMs = 20_000, lockWaitMs = 4_000 }) {
  const store = accounts.credentialStore(id)
  const pending = new Set()
  const stop = new AbortController()
  let failure, timer, scheduledAt, reading, renewal, managing = 0
  function clearTimer() { clearTimeout(timer); timer = scheduledAt = undefined }
  function schedule(at) {
    if (stop.signal.aborted || at === scheduledAt) return
    clearTimer()
    scheduledAt = at
    timer = setTimeout(() => {
      scheduledAt = undefined
      if (at > now()) schedule(at)
      else if (!managing && !renewal) {
        const controller = new AbortController()
        renewal = { controller, promise: renew(controller.signal).finally(() => { renewal = undefined }) }
      }
    }, Math.min(2_147_483_647, Math.max(0, at - now())))
    timer.unref?.()
  }
  // Timers retain neither grants nor a lease. Re-read under a new reservation.
  async function renew(signal) {
    let lease
    try {
      lease = await accounts.acquireAccount('quota-' + id, id)
      const grant = await store.read(PROVIDER)
      if (grant?.accountId && !stop.signal.aborted) await refreshGrant(grant, signal)
    } catch { /* The next UI read reports the sanitized failure, never raw errors. */ }
    finally { await drain(); lease?.release() }
  }
  function plan(grant) {
    if (Number.isFinite(grant.expires) && grant.expires > now() + AHEAD) {
      failure = undefined
      schedule(grant.expires - AHEAD)
    }
  }
  function remember(identity, { reason, status = null, wait = 0, stage = 'refresh' }) {
    clearTimer()
    const attempt = failure?.identity === identity ? failure.detail.attempt + 1 : 1
    const temporary = ['network', 'timeout', 'unknown', 'read'].includes(reason) || status === 429 || status === 408 || status >= 500
    const delay = Math.max(wait, Math.min(300_000, failureCooldownMs * 2 ** Math.min(6, attempt - 1)))
    const retryAt = temporary ? now() + delay : null
    failure = { identity, detail: { stage, reason, status, attempt, retryAt } }
    if (retryAt && attempt <= 3) schedule(retryAt)
    rejected(failure.detail)
  }
  function check(grant) {
    const identity = fingerprint(grant)
    if (failure?.identity !== identity) failure = undefined
    if (failure) {
      const { retryAt, reason } = failure.detail
      // Never automatically replay a revoked grant or a possibly rotated token
      // whose replacement DSH failed to persist. A new login changes identity.
      if (retryAt > now() || needsLogin(reason) || ['invalid', 'write', 'changed'].includes(reason)) rejected(failure.detail)
    }
    if (typeof grant.refresh !== 'string' || !grant.refresh) remember(identity, { reason: 'missing' })
    return identity
  }
  async function drain() { while (pending.size) await Promise.allSettled([...pending]) }
  function track(operation) {
    pending.add(operation)
    void operation.then(() => pending.delete(operation), () => pending.delete(operation))
    return operation
  }
  function protectedStore(expected, signal, background) {
    return {
      ...store,
      async read(provider) {
        stop.signal.throwIfAborted()
        const grant = await store.read(provider)
        if (grant) plan(grant)
        return grant
      },
      delete: async () => fail('QUOTA_ACCOUNT_CHANGED'),
      modify(provider, mutate, options) {
        const wait = background ? AbortSignal.any([signal, AbortSignal.timeout(lockWaitMs)]) : options?.signal
        return track(modify(provider, mutate, expected, signal, wait))
      },
    }
  }
  async function modify(provider, mutate, expected, signal, lockSignal) {
    let nextIdentity, inside = false
    const before = await store.read(provider)
    if (!before || (expected && before.accountId !== expected)) fail('QUOTA_ACCOUNT_CHANGED')
    let identity = fingerprint(before)
    if (before.expires <= now() + AHEAD) check(before)
    try {
      const observed = failure
      const stored = await waitForLock(store, provider, async current => {
        inside = true
        stop.signal.throwIfAborted(); signal?.throwIfAborted(); lockSignal?.throwIfAborted()
        if (!current || current.accountId !== before.accountId) remember(identity, { reason: 'changed' })
        if (current.expires > now() + AHEAD) { inside = false; return undefined }
        // The authoritative check is inside DSH's cross-process lock. In
        // particular, a failed concurrent update did not change the grant.
        if (failure && failure !== observed && failure.identity === fingerprint(current)) rejected(failure.detail)
        identity = check(current)
        const hint = {}
        let next
        try { next = await observeRetryAfter(() => mutate(current), hint) }
        catch (error) { remember(identity, refreshFailure(error, hint)) }
        if (next !== undefined) {
          if (next.accountId !== current.accountId) remember(identity, { reason: 'changed' })
          nextIdentity = fingerprint(next)
        }
        // Never race cancellation against persistence after the issuer rotated.
        inside = false
        return next
      }, lockSignal)
      if (nextIdentity && fingerprint(stored) !== nextIdentity) remember(identity, { stage: 'credentials', reason: 'write' })
      failure = undefined
      if (stored) plan(stored)
      return stored
    } catch (error) {
      if (inside || error?.code === 'QUOTA_REFRESH_FAILED') throw error
      if (!nextIdentity && lockSignal?.aborted) {
        if (lockSignal.reason?.name === 'TimeoutError') remember(identity, { stage: 'credentials', reason: 'timeout' })
        throw lockSignal.reason
      }
      remember(identity, { stage: 'credentials', reason: nextIdentity ? 'write' : 'read' })
    }
  }
  async function refreshGrant(expected, signal, background = true) {
    const raw = await store.read(PROVIDER)
    stop.signal.throwIfAborted(); signal.throwIfAborted()
    if (!raw || raw.accountId !== expected.accountId) fail('QUOTA_ACCOUNT_CHANGED')
    if (raw.expires > now() + AHEAD) { failure = undefined; plan(raw); return }
    const identity = check(raw)
    const prior = failure
    const timed = AbortSignal.any([signal, stop.signal, AbortSignal.timeout(timeoutMs)])
    try {
      const models = createModels({ credentials: protectedStore(expected.accountId, timed, background), authContext: { env: async () => undefined, fileExists: async () => false } })
      models.setProvider(openaiCodexProvider())
      const result = await models.getAuth(PROVIDER, { signal: timed })
      const refreshed = await store.read(PROVIDER)
      if (!result || !refreshed || refreshed.accountId !== expected.accountId) remember(identity, { reason: 'changed' })
      if (!refreshed.access || typeof refreshed.access !== 'string' || !Number.isFinite(refreshed.expires) || refreshed.expires <= now()) {
        remember(fingerprint(refreshed), { reason: 'invalid' })
      }
      failure = undefined
      plan(refreshed)
    } catch (error) {
      if (stop.signal.aborted || signal.aborted) fail('PLUGIN_STOPPED')
      if (failure && failure !== prior) rejected(failure.detail)
      if (error?.code === 'CREDENTIAL_READ_FAILED') remember(identity, { stage: 'credentials', reason: 'read' })
      remember(identity, timed.aborted ? { reason: 'timeout' } : refreshFailure(error))
    }
  }
  const reader = new QuotaReader({ credentials: accounts.recordStore(id), cacheTtlMs, fetch, refreshGrant,
    refreshAheadMs: AHEAD, onGrant: plan })
  async function load(refresh) {
    let lease
    try {
      lease = await accounts.acquireAccount('quota-' + id, id)
      if (stop.signal.aborted || managing) return empty('quota-stopped')
      const card = await reader.read(refresh)
      if (card.message === 'quota-reauth-required' || card.message === 'quota-refresh-failed') {
        return { ...card, diagnostic: failure?.detail ?? readError() }
      }
      return card
    } catch (error) {
      if (stop.signal.aborted) return empty('quota-stopped')
      if (error?.code === 'ACCOUNT_SIGNED_OUT') return empty('quota-signed-out')
      if (error?.code === 'LOGIN_IN_PROGRESS') return empty('quota-unavailable')
      return { ...empty('quota-unavailable'), diagnostic: readError() }
    } finally {
      await drain()
      lease?.release()
    }
  }
  return {
    credentials: protectedStore(),
    writing: () => pending.size > 0,
    // Give an explicit login/removal priority over background reads. Only
    // cancel quota work; the normal assertIdle guard still decides admission.
    async manage(action) {
      managing++
      let timeout
      try {
        if (reading || renewal) {
          reader.interrupt()
          renewal?.controller.abort()
          await Promise.race([Promise.allSettled([reading?.promise, renewal?.promise]),
            new Promise(resolve => { timeout = setTimeout(resolve, 500) })])
        }
        return await action()
      } finally { clearTimeout(timeout); managing-- }
    },
    async refreshForDispatch(accountId, signal = new AbortController().signal) {
      try { await refreshGrant({ accountId }, signal, false) }
      finally { await drain() }
    },
    read(refresh = false) {
      if (stop.signal.aborted || managing) return Promise.resolve(empty('quota-stopped'))
      // Coalesce identical polls across panels/windows before taking any lease.
      if (reading && (!refresh || reading.refresh)) return reading.promise
      const job = { refresh }
      job.promise = load(refresh).finally(() => { if (reading === job) reading = undefined })
      reading = job
      return job.promise
    },
    // Cancelling a login or refreshing after a reset must not bypass a guard
    // on the same refresh token. check() invalidates it on replacement.
    forget() { reader.forget(); reading = undefined },
    dispose() { stop.abort(); clearTimer(); reader.dispose() },
  }
}
