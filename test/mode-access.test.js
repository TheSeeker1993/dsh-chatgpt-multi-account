import test from 'node:test'
import assert from 'node:assert/strict'
import { Accounts } from '../multi/accounts.js'
import { createModeAccess } from '../multi/mode-access.js'
import { catalogIdentity } from '../multi/catalog-registration.js'
import { summarizeCatalog, CATALOG_REPORT_URL } from '../multi/catalog-report.js'
import { MODEL_IDS } from '../multi/routing.js'

const astra = 'gpt-6.3-astra'
const model = (slug = astra, efforts = ['max', 'ultra', 'persistent', 'xhigh'], preferred = 'xhigh') => ({
  slug, visibility: 'list', supported_reasoning_levels: efforts.map(effort => ({ effort })), multi_agent_reasoning_effort: preferred,
})
const grant = accountId => ({ kind: 'grant', payload: { type: 'oauth', accountId, access: 'synthetic', refresh: 'synthetic', expires: Date.now() + 3600000 } })
const denied = { code: 'MODE_UNAVAILABLE' }

async function fixture(t, rows, options = {}) {
  const maps = { accounts: new Map(), sessions: new Map() }, records = new Map(), calls = []
  const domain = { table: name => ({ get: id => maps[name].get(id), put: (id, value) => maps[name].set(id, value) }), close: async () => {} }
  const accounts = new Accounts({ domain, credentials: { readRecord: async key => structuredClone(records.get(key)), describeRecord: async key => ({ configured: records.has(key) }) } })
  const a = await accounts.create('Synthetic A'), b = await accounts.create('Synthetic B')
  records.set(accounts.key(a), grant('issuer-a')); records.set(accounts.key(b), grant('issuer-b'))
  await accounts.select('session', a)
  const lease = await accounts.acquireSession('session')
  const access = createModeAccess(accounts, { retryDelayMs: 1, ...options, fetch: async (url, init) => {
    calls.push({ url, method: init.method, issuer: init.headers['chatgpt-account-id'], leases: accounts.activeAccounts.get(a) })
    const result = typeof rows === 'function' ? await rows(calls.at(-1), records, accounts.key(a), init.signal) : rows
    return result instanceof Response ? result : Response.json({ models: result })
  } })
  t.after(async () => { await access.dispose(); lease.release(); await accounts.close() })
  return { a, b, accounts, records, access, calls, check: (id, mode) => access(a, lease.replayIdentity, id, mode) }
}

test('one transient failure retries only the same catalog GET, then caches verified access', async t => {
  let first = true
  const f = await fixture(t, () => {
    if (first) { first = false; throw Error('private') }
    return [{ ...model(), max_context_window: 872000 }]
  })
  const run = () => f.access(f.a, catalogIdentity(f.a, 'issuer-a'), astra, undefined, undefined, 500000)
  await Promise.all([run(), run()]); await run()
  assert.equal(f.calls.length, 2)
  assert.ok(f.calls.every(c => c.method === 'GET' && c.issuer === 'issuer-a' && c.url === CATALOG_REPORT_URL))
  assert.equal(f.accounts.activeAccounts.get(f.a), 1)
})

test('exhausted network retry reports safe discovery failure without poisoning the next dispatch', async t => {
  let offline = true
  const f = await fixture(t, () => { if (offline) throw Error('private'); return [model()] }, {
    LlmError: { fromFailure: failure => Object.assign(Error(failure.message), { failure }) },
  })
  await assert.rejects(f.check(astra, 'ultra'), e => e.failure.code === 'DISCOVERY_FAILED' && /CATALOG_NETWORK/.test(e.message) && !e.message.includes('private'))
  assert.equal(f.calls.length, 2)
  offline = false
  assert.equal(await f.check(astra, 'ultra'), 'xhigh')
  assert.equal(f.calls.length, 3)
})

test('timeout retries once; account rotation and cancellation prevent retry', async t => {
  const f = await fixture(t, (_, __, ___, signal) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason))), { timeoutMs: 20 })
  await assert.rejects(f.check(astra, 'max'), { code: 'CATALOG_TIMEOUT' })
  assert.equal(f.calls.length, 2)
  const g = await fixture(t, (_, records, key) => { records.set(key, grant('other')); throw Error('offline') })
  await assert.rejects(g.check(astra, 'max'), { code: 'CATALOG_ACCOUNT_CHANGED' })
  assert.equal(g.calls.length, 1)
  const cancel = new AbortController()
  const h = await fixture(t, () => { cancel.abort(); throw Error('offline') })
  await assert.rejects(h.access(h.a, catalogIdentity(h.a, 'issuer-a'), astra, 'max', cancel.signal), { name: 'AbortError' })
  assert.equal(h.calls.length, 1)
})

test('no retries for explicit rejection, rate limiting or malformed catalog', async t => {
  for (const [status, code] of [[401, 'CATALOG_AUTH_REJECTED'], [403, 'CATALOG_AUTH_REJECTED'], [429, 'CATALOG_THROTTLED'], [200, 'CATALOG_PAYLOAD']]) {
    const f = await fixture(t, () => new Response('bad', { status }))
    await assert.rejects(f.check(astra, 'max'), { code })
    assert.equal(f.calls.length, 1)
  }
})

test('account visibility and mode announcements are required, not just model presence', async t => {
  const f = await fixture(t, [model(astra, ['max']), { ...model('gpt-6.2-sol'), visibility: 'hide' }, model('gpt-6-sol'), model('gpt-6-sol')])
  for (const [id, mode] of [[astra, 'persistent'], [astra, 'ultra'], ['gpt-6.2-sol', 'max'], ['gpt-6-sol', 'max'], ['gpt-6-astra', 'max']]) {
    await assert.rejects(f.check(id, mode), denied)
  }
  assert.equal(await f.check(astra, 'max'), 'max')
  assert.deepEqual(f.calls, [{ url: CATALOG_REPORT_URL, method: 'GET', issuer: 'issuer-a', leases: 2 }])
  assert.equal(f.accounts.activeAccounts.get(f.a), 1)
  await assert.rejects(f.accounts.select('session', f.b), { code: 'SESSION_BUSY' })
})

test('local restrictions precede catalog; max covers all current picker routes', async t => {
  const f = await fixture(t, MODEL_IDS.map(id => model(id)))
  for (const [id, mode] of [['gpt-5.5', 'max'], ['gpt-5.5', 'ultra'], ['gpt-future', 'max'], ['gpt-6.2-astra', 'persistent'], ['gpt-6-luna', 'ultra'], ['gpt-5.6-luna', 'ultra'], [astra, 'disabled'], [astra, 'high']]) {
    await assert.rejects(f.check(id, mode), denied)
  }
  assert.equal(f.calls.length, 0)
  for (const id of MODEL_IDS.filter(id => id !== 'gpt-5.5')) assert.equal(await f.check(id, 'max'), 'max')
  assert.equal(await f.check(astra, 'persistent'), 'disabled')
  assert.equal(await f.check(astra, 'ultra'), 'xhigh')
})

test('context access checks actual account ceiling, model visibility and requested effort together', async t => {
  const f = await fixture(t, [
    { ...model(), context_window: 272000, max_context_window: 872000 },
    { ...model('gpt-6.2-sol'), context_window: 500000, max_context_window: '872000' },
    { ...model('gpt-6-luna'), context_window: 272000, max_context_window: 872000, visibility: 'hide' },
  ])
  const check = (id, size, mode) => f.access(f.a, catalogIdentity(f.a, 'issuer-a'), id, mode, undefined, size)
  assert.equal(await check(astra, 872000, 'persistent'), 'disabled')
  assert.equal(await check(astra, 500000, 'ultra'), 'xhigh')
  await check('gpt-6.2-sol', 272000)
  await assert.rejects(check('gpt-6.2-sol', 872000, 'max'), { code: 'CONTEXT_WINDOW_UNAVAILABLE' })
  await assert.rejects(check(astra, 1000000), { code: 'CONTEXT_WINDOW_UNAVAILABLE' })
  await assert.rejects(check('gpt-6-luna', 872000), denied)
})

test('Ultra honors supported fixed effort or listed max and rejects unsafe aliases', async t => {
  const rows = [model(astra, ['ultra', 'high'], 'high'), model('gpt-6.2-sol', ['ultra', 'max'], 'xhigh'), model('gpt-6.2-astra', ['ultra', 'max'], 'ultra'), model('gpt-6.1-sol', ['ultra', 'private'], 'private')]
  const summary = summarizeCatalog({ models: rows }, new Set())
  assert.deepEqual(summary.map(row => row.multiAgentReasoningEffort), ['high', 'xhigh', undefined, undefined])
  const f = await fixture(t, rows)
  assert.equal(await f.check(astra, 'ultra'), 'high')
  assert.equal(await f.check('gpt-6.2-sol', 'ultra'), 'max')
  assert.equal(await f.check('gpt-6.2-astra', 'ultra'), 'max')
  await assert.rejects(f.check('gpt-6.1-sol', 'ultra'), denied)
})

test('issuer changes and report failures never grant access or fall back to another account', async t => {
  const f = await fixture(t, call => call.issuer === 'issuer-b' ? new Response(null, { status: 403 }) : [model()])
  const identityB = catalogIdentity(f.b, 'issuer-b')
  await assert.rejects(f.access(f.a, identityB, astra, 'max'), { code: 'CATALOG_ACCOUNT_CHANGED' })
  assert.equal(f.calls.length, 0)
  assert.equal(await f.check(astra, 'max'), 'max')
  await assert.rejects(f.access(f.b, identityB, astra, 'max'), { code: 'CATALOG_AUTH_REJECTED' })
  f.records.set(f.accounts.key(f.a), grant('other'))
  await assert.rejects(f.check(astra, 'max'), { code: 'CATALOG_ACCOUNT_CHANGED' })
  assert.deepEqual(f.calls.map(call => call.issuer), ['issuer-a', 'issuer-b'])
})

test('issuer rotation during catalog fetch fails closed and frees the nested lease', async t => {
  const f = await fixture(t, (_, records, key) => { records.set(key, grant('other')); return [model()] })
  await assert.rejects(f.check(astra, 'persistent'), { code: 'CATALOG_ACCOUNT_CHANGED' })
  assert.equal(f.accounts.activeAccounts.get(f.a), 1)
})
