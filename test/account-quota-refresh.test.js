import assert from 'node:assert/strict'
import { test } from 'node:test'
import { channel } from 'node:diagnostics_channel'
import { retryAfterMs } from '../lib/protocol/retry.js'
import { observeRetryAfter } from '../multi/refresh-errors.js'
import { Accounts } from '../multi/accounts.js'
import { createAccountQuotaReader } from '../multi/quota.js'
const deferred = () => { let resolve; const promise = new Promise(r => { resolve = r }); return { promise, resolve } }

export async function quotaFixture(native = {}) {
  const maps = { accounts: new Map(), sessions: new Map() }, records = new Map(), chains = new Map()
  const domain = { table: name => ({ get: id => maps[name].get(id), entries: () => maps[name].entries(), put: async (id, v) => maps[name].set(id, v), delete: async id => maps[name].delete(id) }), close: async () => {} }
  const credentials = { readRecord: async key => structuredClone(records.get(key)), describeRecord: async key => ({ configured: records.has(key) }), deleteRecord: async key => records.delete(key),
    modifyRecord(key, fn) { const op = (chains.get(key) ?? Promise.resolve()).then(async () => { const next = await fn(structuredClone(records.get(key))); if (next !== undefined) records.set(key, next); return structuredClone(records.get(key)) }); chains.set(key, op.catch(() => {})); return op } }
  const accounts = new Accounts({ domain, credentials })
  const id = await accounts.create('synthetic'), other = await accounts.create('other')
  const grant = accountId => ({ kind: 'grant', payload: { type: 'oauth', access: 'old', refresh: 'refresh', expires: 1, accountId } })
  records.set(accounts.key(id), grant('issuer')); records.set(accounts.key(other), grant('other-issuer'))
  const beforeOther = structuredClone(records.get(accounts.key(other)))
  const stats = { refresh: 0, usage: 0 }, state = { now: Date.now(), reject: false, hold: null, expired: false }
  const oauth = { async refresh(old) { stats.refresh++; if (state.hold) { state.hold.started.resolve(); await state.hold.finish.promise } if (state.reject) throw state.reject; return { ...old, access: 'new', refresh: 'rotated', expires: state.expired ? 1 : Date.now() + 3600000 } } }
  const createModels = native.createModels ?? (({ credentials: c }) => ({ setProvider() {}, async getAuth(_provider, { signal }) {
    const work = c.modify('openai-codex', async current => current.expires > Date.now() + 300000 ? undefined : oauth.refresh(current))
    return Promise.race([work.then(() => ({ source: 'OAuth' })), new Promise((_, reject) => { signal.addEventListener('abort', () => reject(signal.reason), { once: true }) })])
  } }))
  const openaiCodexProvider = () => {
    if (!native.openaiCodexProvider) return {}
    const provider = native.openaiCodexProvider(); provider.auth = { ...provider.auth, oauth: { ...provider.auth.oauth, refresh: oauth.refresh } }; return provider
  }
  const reader = createAccountQuotaReader({ accounts, id, createModels, openaiCodexProvider, now: () => state.now, cacheTtlMs: native.cacheTtlMs ?? 0, lockWaitMs: native.lockWaitMs,
    fetch: native.fetch ?? (async (_url, init) => { stats.usage++; assert.equal(init.headers.authorization, 'Bearer new'); return Response.json({ plan_type: 'plus' }) }) })
  return { accounts, id, other, records, beforeOther, stats, state, reader }
}

test('expired quota uses one native auth resolution, then usage, only for its own account', async () => {
  const f = await quotaFixture()
  const values = await Promise.all(Array.from({ length: 5 }, () => f.reader.read(true)))
  assert.ok(values.every(x => x.status === 'logged-in'))
  assert.equal(f.stats.refresh, 1)
  assert.equal(f.stats.usage, 1, 'overlapping polls share a single quota GET')
  assert.deepEqual(f.records.get(f.accounts.key(f.other)), f.beforeOther)
  assert.equal(f.accounts.activeAccounts.get(f.id), 0)
  assert.equal(f.accounts.activeSessions.size, 1, 'bounded fixed quota lease key')
  f.reader.dispose()
})

test('temporary and recognized revoked refresh failures are throttled even on forced reads', async () => {
  for (const [error, code] of [[new Error('network token secret'), 'quota-refresh-failed'], [new Error('OpenAI Codex token refresh failed (400): {"error":{"code":"refresh_token_reused"}}'), 'quota-reauth-required']]) {
    const f = await quotaFixture(); f.state.reject = error
    for (let n = 0; n < 5; n++) assert.equal((await f.reader.read(true)).message, code)
    assert.equal(f.stats.refresh, 1); assert.equal(f.stats.usage, 0)
    f.state.now += 60001
    assert.equal((await f.reader.read(true)).message, code)
    assert.equal(f.stats.refresh, code === 'quota-reauth-required' ? 1 : 2, 'never replay a revoked grant')
    assert.doesNotMatch(JSON.stringify(await f.reader.read()), /secret|refresh_token_reused/)
    f.reader.dispose()
  }
})

test('native refresh returning an expired rotated token is throttled as a failed refresh', async () => {
  const f = await quotaFixture(); f.state.expired = true
  for (let n = 0; n < 4; n++) assert.equal((await f.reader.read(true)).message, 'quota-refresh-failed')
  assert.equal(f.stats.refresh, 1); assert.equal(f.stats.usage, 0)
  f.reader.dispose()
})

test('missing refresh grant requires login without calling native auth or usage', async () => {
  const f = await quotaFixture(); delete f.records.get(f.accounts.key(f.id)).payload.refresh
  assert.equal((await f.reader.read()).message, 'quota-reauth-required')
  assert.equal(f.stats.refresh, 0); assert.equal(f.stats.usage, 0)
})

test('unload keeps lease until noncooperative native rotation is persisted and suppresses usage', async () => {
  const f = await quotaFixture(); f.state.hold = { started: deferred(), finish: deferred() }
  const read = f.reader.read(); await f.state.hold.started.promise
  await assert.rejects(f.accounts.remove(f.id), { code: 'ACCOUNT_BUSY' })
  f.reader.dispose()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(f.accounts.activeAccounts.get(f.id), 1)
  f.state.hold.finish.resolve()
  assert.equal((await read).message, 'quota-stopped')
  assert.equal(f.records.get(f.accounts.key(f.id)).payload.refresh, 'rotated')
  assert.equal(f.accounts.activeAccounts.get(f.id), 0)
  assert.equal(f.stats.usage, 0)
})

test('a fresh access grant never refreshes on quota refusal, Cloudflare or rate limiting', async () => {
  for (const [status, headers, code] of [[401, {}, 'quota-token-rejected'], [403, { 'cf-mitigated': 'challenge' }, 'quota-blocked'], [429, {}, 'quota-throttled']]) {
    let usage = 0
    const f = await quotaFixture({ fetch: async () => { usage++; return new Response('', { status, headers }) } })
    f.records.get(f.accounts.key(f.id)).payload.expires = Date.now() + 3600000
    assert.equal((await f.reader.read(true)).message, code)
    assert.equal(f.stats.refresh, 0); assert.equal(usage, 1)
    f.reader.dispose()
  }
})

test('issuer replacement invalidates fresh cached windows and a response in flight', async () => {
  let f, calls = 0
  const hold = { started: deferred(), finish: deferred() }
  f = await quotaFixture({ cacheTtlMs: 60000, fetch: async () => {
    calls++
    if (calls === 1) return Response.json({ plan_type: 'plus' })
    hold.started.resolve(); await hold.finish.promise
    return Response.json({ plan_type: 'pro' })
  } })
  assert.equal((await f.reader.read()).planType, 'plus')
  f.records.get(f.accounts.key(f.id)).payload.accountId = 'new-issuer'
  const read = f.reader.read()
  await hold.started.promise
  assert.equal(calls, 2, 'old issuer cache was not used')
  f.records.get(f.accounts.key(f.id)).payload.accountId = 'third-issuer'
  hold.finish.resolve()
  const result = await read
  assert.equal(result.message, 'quota-unavailable'); assert.equal(result.planType, null)
  f.reader.dispose()
})

test('a malformed refreshed identity never overwrites the selected account', async () => {
  const f = await quotaFixture({ createModels: ({ credentials }) => ({ setProvider() {}, async getAuth() { await credentials.modify('openai-codex', async x => ({ ...x, accountId: 'foreign', access: 'new' })); return {} } }) })
  assert.equal((await f.reader.read()).message, 'quota-refresh-failed')
  assert.equal(f.records.get(f.accounts.key(f.id)).payload.accountId, 'issuer')
  assert.equal(f.stats.usage, 0)
})

test('OAuth diagnostics are closed data: nested HTTP, malformed response, timeouts and network', async () => {
  for (const [status, reason, error] of [
    ...[400, 401, 403, 429, 500, 503].map(n => [n, 'http', new Error(`OpenAI Codex token refresh failed (${n}): {"error":"private@example.invalid"}`)]),
    [null, 'network', new Error('OpenAI Codex token refresh error: fetch failed')],
    [null, 'timeout', new Error('OpenAI Codex token refresh error: The operation was aborted due to timeout')],
    [null, 'invalid', new Error('OpenAI Codex token refresh response missing fields: secret')],
    [401, 'revoked', new Error('OpenAI Codex token refresh failed (401): {"error":"invalid_grant"}')],
  ]) {
    const f = await quotaFixture()
    f.state.reject = new Error('secret', { cause: error })
    const card = await f.reader.read()
    const retry = ['network', 'timeout'].includes(reason) || status >= 500 || status === 429
    assert.deepEqual(card.diagnostic, { stage: 'refresh', status, reason, attempt: 1, retryAt: retry ? f.state.now + 10000 : null })
    assert.equal(card.message, reason === 'revoked' ? 'quota-reauth-required' : 'quota-refresh-failed')
    assert.doesNotMatch(JSON.stringify(card), /private|secret|issuer|example|Bearer|invalid_grant/)
    f.reader.dispose()
  }
})

test('Retry-After for native refresh is scoped to the exact request and removed on failure', async () => {
  const start = channel('undici:request:create'), headers = channel('undici:request:headers')
  const request = { origin: 'https://auth.openai.com', path: '/oauth/token', method: 'POST' }
  const notify = (r, seconds) => headers.publish({ request: r, response: { statusCode: 429, headers: [Buffer.from('Retry-After'), Buffer.from(seconds)] } })
  const a = {}, b = {}
  await observeRetryAfter(async () => {
    start.publish({ request })
    const other = { ...request }
    await observeRetryAfter(async () => {
      start.publish({ request: other }); notify(other, '44'); notify(request, '33')
      const wrong = { ...request, path: '/other' }; start.publish({ request: wrong }); notify(wrong, '99')
    }, b)
  }, a)
  notify(request, '88')
  assert.equal(a.ms, 33000); assert.equal(b.ms, 44000)
  assert.equal(retryAfterMs('Sun, 06 Nov 1994 08:49:37 GMT', Date.parse('1994-11-06T08:49:00Z')), 37000)
  assert.equal(retryAfterMs('-1'), 0); assert.equal(retryAfterMs('wrong'), 0)
})

test('automatic recovery respects Retry-After, increases delay and holds no lease during backoff', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const f = await quotaFixture()
  const tick = async ms => { f.state.now += ms; t.mock.timers.tick(ms); await new Promise(resolve => setImmediate(resolve)) }
  f.state.reject = Object.assign(new Error('secret'), { status: 429, headers: new Headers({ 'retry-after': '16' }) })
  const first = await f.reader.read(true)
  assert.equal(first.diagnostic.retryAt, f.state.now + 16000)
  assert.equal(f.accounts.activeAccounts.get(f.id), 0)
  await tick(15999); await f.reader.read(true); assert.equal(f.stats.refresh, 1)
  await tick(1); assert.equal(f.stats.refresh, 2)
  const second = await f.reader.read(true)
  assert.equal(second.diagnostic.attempt, 2); assert.equal(second.diagnostic.retryAt, f.state.now + 20000)
  f.state.reject = false
  await tick(20000); assert.equal(f.stats.refresh, 3); assert.equal(f.stats.usage, 0)
  assert.equal((await f.reader.read()).status, 'logged-in')
  f.reader.dispose(); await tick(3600000); assert.equal(f.stats.refresh, 3)
})

test('native rotation scheduled five minutes before expiry, even with cached quota', async t => {
  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: Date.now() })
  const f = await quotaFixture({ cacheTtlMs: 60000, fetch: async () => Response.json({ plan_type: 'plus' }) })
  f.records.get(f.accounts.key(f.id)).payload.expires = f.state.now + 305000
  assert.equal((await f.reader.read()).status, 'logged-in'); assert.equal(f.stats.refresh, 0)
  f.state.now += 5000; t.mock.timers.tick(5000); await new Promise(resolve => setImmediate(resolve))
  assert.equal(f.stats.refresh, 1); assert.equal(f.accounts.activeAccounts.get(f.id), 0)
  f.reader.dispose()
})

test('the same native lock and failure guard cover a message and a quota read; another account stays usable', async () => {
  for (const fail of [false, true]) {
    const f = await quotaFixture()
    const started = deferred(), finish = deferred()
    const operation = f.reader.credentials.modify('openai-codex', async current => {
      started.resolve(); await finish.promise
      if (fail) throw new Error('OpenAI Codex token refresh failed (503): secret')
      return { ...current, access: 'new', refresh: 'rotated', expires: Date.now() + 3600000 }
    })
    await started.promise
    const reading = f.reader.read(true)
    const other = await f.accounts.acquireAccount('other', f.other); other.release()
    await new Promise(resolve => setImmediate(resolve)); finish.resolve()
    if (fail) await assert.rejects(operation, { code: 'QUOTA_REFRESH_FAILED' }); else await operation
    const card = await reading
    assert.equal(f.stats.refresh, 0, 'no second provider call after waiting for lock')
    assert.equal(card.status, fail ? 'query-failed' : 'logged-in')
    if (fail) assert.equal(card.diagnostic.status, 503)
    assert.deepEqual(f.records.get(f.accounts.key(f.other)), f.beforeOther)
    f.reader.dispose()
  }
})

test('a failed DSH write after rotation does not replay the old refresh token', async () => {
  const f = await quotaFixture()
  const modify = f.accounts.credentials.modifyRecord
  f.accounts.credentials.modifyRecord = async (key, fn) => { await fn(f.records.get(key)); throw new Error('secret path') }
  const card = await f.reader.read(true)
  assert.deepEqual(card.diagnostic, { stage: 'credentials', reason: 'write', attempt: 1, status: null, retryAt: null })
  f.reader.forget(); f.state.now += 1000000; f.accounts.credentials.modifyRecord = modify
  assert.equal((await f.reader.read(true)).diagnostic.reason, 'write'); assert.equal(f.stats.refresh, 1)
  f.records.get(f.accounts.key(f.id)).payload.refresh = 'replacement'
  assert.equal((await f.reader.read(true)).status, 'logged-in')
  f.reader.dispose()
})

test('quota HTTP failures respect Retry-After without blocking or rotating OAuth', async () => {
  for (const status of [400, 401, 403, 429, 503]) {
    let calls = 0
    const f = await quotaFixture({ fetch: async () => { calls++; return new Response('private', { status, headers: { 'Retry-After': '50' } }) } })
    f.records.get(f.accounts.key(f.id)).payload.expires = Date.now() + 3600000
    const start = Date.now(), result = await f.reader.read(true)
    assert.equal(result.diagnostic.status, status); assert.equal(result.diagnostic.stage, 'usage')
    if ([429, 503].includes(status)) {
      assert.ok(result.diagnostic.retryAt >= start + 50000)
      await f.reader.read(true)
    }
    assert.equal(calls, 1); assert.equal(f.stats.refresh, 0)
    f.reader.dispose()
  }
})

test('a stalled document queue times out without holding a lease or allowing a late write', async t => {
  const f = await quotaFixture({ lockWaitMs: 20 })
  const blocked = deferred(), finished = deferred()
  const release = setTimeout(blocked.resolve, 2000)
  t.after(() => { clearTimeout(release); f.reader.dispose() })
  f.accounts.credentials.modifyRecord = async (key, fn) => {
    await blocked.promise
    try { return await fn(f.records.get(key)) } finally { finished.resolve() }
  }
  const card = await f.reader.read()
  assert.equal(card.diagnostic.stage, 'credentials'); assert.equal(card.diagnostic.reason, 'timeout')
  assert.equal(f.accounts.activeAccounts.get(f.id), 0)
  blocked.resolve(); await finished.promise
  assert.equal(f.stats.refresh, 0)
})

test('a malformed success or request timeout never verifies access', async () => {
  for (const reason of ['timeout', 'invalid']) {
    const f = await quotaFixture({ fetch: async () => {
      if (reason === 'timeout') throw new DOMException('secret', 'TimeoutError')
      return Response.json({ error: 'private' })
    } })
    const result = await f.reader.read()
    assert.equal(result.status, 'query-failed'); assert.equal(result.diagnostic.reason, reason)
    assert.doesNotMatch(JSON.stringify(result), /secret|private/)
    f.reader.dispose()
  }
})
