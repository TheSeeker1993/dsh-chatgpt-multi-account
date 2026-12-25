import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../client/index.js', import.meta.url), 'utf8')
const section = (start, end) => {
  const i = source.indexOf(start), j = source.indexOf(end, i)
  assert.ok(i >= 0 && j > i)
  return source.slice(i, j)
}
const controllers = [
  section('    function text(', '    const RefreshIcon'),
  section('    async function request(', '    function PromptArea('),
  section('    function accessLabel(', '    function AccountCard('),
  section('    function safeDiagnostic(', '    function AccountPanel('),
  '({ watchAccounts, accountsChanged, watchAccount, accessLabel, diagnosticSummary, quotaMessage, autoCheck, copyDiagnostic, request })',
].join('\n')
const settle = () => new Promise(resolve => setImmediate(resolve))
const saved = { status: 'signed-in' }
const fresh = { status: 'logged-in', freshness: 'fresh', fetchedAt: 123, windows: [] }
const snapshot = id => ({ accounts: [{ id }], sessionAccountId: id })

// Non-cooperative transport: abort does not settle fetch or its body.
function fixture() {
  let now = 100_000, view
  const requests = [], timers = new Set(), navigator = {}, window = new EventTarget()
  function schedule(fn, delay, interval = false) {
    const timer = { fn, at: now + delay, repeat: interval ? delay : 0 }
    timers.add(timer)
    return timer
  }
  function advance(ms) {
    const until = now + ms
    while (true) {
      const timer = [...timers].sort((a, b) => a.at - b.at)[0]
      if (!timer || timer.at > until) break
      now = timer.at
      if (timer.repeat) timer.at += timer.repeat
      else timers.delete(timer)
      timer.fn()
    }
    now = until
  }
  const api = vm.runInNewContext(controllers, {
    Event, EventTarget, AbortController, navigator, window, Date: { now: () => now }, invalidateCatalog() {},
    setTimeout: schedule, setInterval: (fn, delay) => schedule(fn, delay, true),
    clearTimeout: timer => timers.delete(timer), clearInterval: timer => timers.delete(timer),
    fetch: (url, options) => new Promise(resolve => requests.push({ url, ...options,
      respond: data => resolve({ ok: true, json: async () => data }),
      fail: error => resolve({ ok: false, json: async () => ({ error }) }),
    })),
  })
  return { ...api, advance, timers, requests, navigator, window, publish: next => { view = next }, get view() { return view } }
}

test('slow accounts GET survives successive polls; change and focus supersede stale reads', async () => {
  const f = fixture(), stop = f.watchAccounts('a b', f.publish)
  f.advance(11_000)
  assert.equal(f.requests.length, 1)
  assert.equal(f.requests[0].url, 'api/chatgpt-accounts?sessionId=a%20b')
  f.requests[0].respond(snapshot('slow')); await settle()
  assert.equal(f.view.snapshot.sessionAccountId, 'slow')
  f.advance(4000); f.accountsChanged(); f.window.dispatchEvent(new Event('focus'))
  assert.equal(f.requests.length, 4)
  assert.equal(f.requests[1].signal.aborted, true)
  assert.equal(f.requests[2].signal.aborted, true)
  f.requests[3].respond(snapshot('new')); await settle()
  f.requests[1].respond(snapshot('old')); f.requests[2].respond(snapshot('old')); await settle()
  assert.equal(f.view.snapshot.sessionAccountId, 'new')
  stop(); f.accountsChanged(); f.advance(20_000)
  assert.equal(f.requests.length, 4)
  assert.equal(f.timers.size, 0)
})

test('mutations lock only their own rows; stale POSTs cannot revive removed accounts', async () => {
  const f = fixture(), stop = f.watchAccounts(undefined, f.publish)
  f.requests[0].respond(snapshot('a')); await settle()
  const remove = f.view.mutate({ action: 'remove', accountId: 'a' })
  assert.equal(f.view.pendingIds.has('a'), true)
  assert.equal(f.view.pending, false)
  assert.equal(await f.view.mutate({ action: 'rename', accountId: 'a' }), false)
  const rename = f.view.mutate({ action: 'rename', accountId: 'b' })
  f.requests[1].respond(snapshot('b')); assert.equal(await remove, true)
  f.requests[3].respond(snapshot('b')); await settle()
  f.requests[2].respond(snapshot('a')); assert.equal(await rename, true)
  assert.equal(f.view.snapshot.accounts[0].id, 'b')
  assert.equal(f.requests[4].method, 'GET')
  const failed = f.view.mutate({ action: 'remove', accountId: 'b' })
  f.requests[5].fail('CREDENTIAL_DELETE_FAILED'); assert.equal(await failed, false)
  f.requests[6].respond(snapshot('b')); await settle()
  f.advance(5000); f.requests[7].respond(snapshot('b')); await settle()
  assert.equal(f.view.errors.get('b'), 'CREDENTIAL_DELETE_FAILED')
  assert.equal(f.view.pendingIds.size, 0)
  stop()
})

test('selection publishes POST immediately, keeps errors after reconciliation and ignores a disposed scope', async () => {
  const f = fixture(), stop = f.watchAccounts('chat', f.publish)
  const select = id => f.view.mutate({ action: 'select', sessionId: 'chat', accountId: id })
  const first = select('a')
  f.requests[1].respond(snapshot('a')); assert.equal(await first, true)
  assert.equal(f.view.snapshot.sessionAccountId, 'a')
  f.requests[0].respond(snapshot('old')); await settle()
  assert.equal(f.view.snapshot.sessionAccountId, 'a')
  const second = select('b')
  f.requests[3].fail('ACCOUNT_BUSY'); assert.equal(await second, false)
  assert.equal(f.view.snapshot, null)
  f.requests[4].respond(snapshot('a')); await settle()
  assert.equal(f.view.error, 'ACCOUNT_BUSY')
  const last = select('b'); stop()
  const stopNew = f.watchAccounts('chat', f.publish)
  f.requests[5].respond(snapshot('b')); assert.equal(await last, false)
  assert.equal(f.view.snapshot, null)
  stopNew()
})

test('accounts, auth and quota have deadlines even for stalled body reads; quota gets 40 s', async () => {
  for (const [name, timeout] of [['accounts', 15_000], ['auth', 15_000], ['quota', 40_000]]) {
    const f = fixture()
    const done = f.request(`api/chatgpt-${name}`, {})
    f.requests[0].respond(new Promise(() => {})); await settle()
    f.advance(timeout - 1); assert.equal(f.requests[0].signal.aborted, false)
    f.advance(1); await assert.rejects(done, /REQUEST_TIMEOUT/)
    assert.equal(f.requests[0].signal.aborted, true)
    assert.equal(f.timers.size, 0)
  }
})

test('status changes cancel pending quota, POST wins over old status and cleanup ignores late results', async () => {
  const f = fixture(), panel = f.watchAccount('a', f.publish)
  const start = panel.status(); f.requests[0].respond(saved); await start
  assert.equal(f.view.quotaPending, true)
  const login = panel.status({ action: 'login' })
  assert.equal(f.requests[1].signal.aborted, true)
  f.requests[2].respond({ status: 'pending' }); await login
  f.advance(1500)
  const cancel = panel.status({ action: 'cancel' })
  assert.equal(f.requests[3].signal.aborted, true)
  f.requests[4].respond(saved); await cancel
  f.requests[1].respond(fresh); f.requests[3].respond({ status: 'pending' }); await settle()
  assert.equal(f.view.auth.status, 'signed-in')
  assert.equal(f.view.card, null)
  const before = f.view
  panel.dispose(); f.requests[5].respond(fresh); await settle()
  assert.equal(f.view, before)
  assert.equal(f.timers.size, 0)
})

test('failed login does not clear a saved sign-in or lose its actionable error on status reload', async () => {
  const f = fixture(), panel = f.watchAccount('a', f.publish)
  const start = panel.status(); f.requests[0].respond(saved); await start
  f.requests[1].respond(fresh); await settle()
  const login = panel.status({ action: 'login' })
  f.requests[2].fail('LOGIN_IN_PROGRESS'); await login
  f.requests[3].respond(saved); await settle()
  assert.equal(f.view.auth.status, 'signed-in')
  assert.equal(f.view.actionError, 'LOGIN_IN_PROGRESS')
  assert.equal(f.accessLabel(f.view.card), 'authVerified')
  panel.dispose()
})

test('retry joins a pending status read; successful status takes precedence over a prior storage error', async () => {
  const f = fixture(), panel = f.watchAccount('a', f.publish)
  const start = panel.status(); f.requests[0].respond({ status: 'failed', code: 'CREDENTIAL_READ_FAILED' }); await start
  const retry = panel.status(); await panel.status()
  assert.equal(f.view.checkingStatus, true)
  assert.equal(f.requests.length, 2)
  assert.equal(f.requests[1].signal.aborted, false)
  f.requests[1].respond(saved); await retry
  assert.equal(f.view.checkingStatus, false)
  assert.equal(f.view.auth.status, 'signed-in')
  assert.equal(f.view.quotaPending, true)
  panel.dispose()
})

test('pending status pauses after three failed reads; explicit retry confirms a timed-out POST without replay', async () => {
  const f = fixture(), panel = f.watchAccount('a', f.publish)
  const login = panel.status({ action: 'login' })
  f.advance(15_000); await login
  assert.equal(f.view.actionError, 'REQUEST_TIMEOUT')
  f.requests[1].respond({ status: 'pending' }); await settle()
  for (let i = 2; i < 5; i++) {
    f.advance(1500); f.requests[i].fail('unexpected'); await settle()
  }
  f.advance(90_000)
  assert.equal(f.requests.length, 5)
  assert.equal(f.view.auth.status, 'pending')
  assert.equal(f.view.readError, 'requestFailed')
  const retry = panel.status(); f.requests[5].respond(saved); await retry
  assert.equal(f.requests.filter(r => r.method === 'POST').length, 1)
  assert.equal(f.view.actionError, '')
  assert.equal(f.view.readError, '')
  panel.dispose()
})

test('retryAt controls both manual and automatic checks; attempt four requires an explicit action', async () => {
  const f = fixture(), panel = f.watchAccount('a', f.publish)
  const failed = (attempt, retryAt) => ({ status: 'query-failed', message: 'quota-refresh-failed', windows: [],
    diagnostic: { stage: 'refresh', reason: 'timeout', attempt, retryAt } })
  const start = panel.status(); f.requests[0].respond(saved); await start
  f.requests[1].respond(failed(1, 101_250)); await settle()
  assert.equal(f.view.seconds, 2)
  f.advance(1249); await panel.check()
  assert.equal(f.view.seconds, 1); assert.equal(f.requests.length, 2)
  f.advance(1); await panel.check()
  assert.equal(f.requests.length, 3)
  assert.equal(f.requests[2].url, 'api/chatgpt-quota?accountId=a')
  assert.equal(f.requests[2].method, 'POST'); assert.equal(f.requests[2].body, '{}')
  f.requests[2].respond(failed(4, 102_500)); await settle()
  await panel.check(); f.advance(1500)
  assert.equal(f.view.seconds, 0); assert.equal(f.requests.length, 3)
  const manual = panel.check(); f.requests[3].respond(fresh); await manual
  assert.equal(f.accessLabel(f.view.card), 'authVerified')
  panel.dispose(); assert.equal(f.timers.size, 0)
})

test('only fresh success verifies sign-in; rejection and temporary failures do not imply reauthentication', () => {
  const { accessLabel } = fixture()
  assert.equal(accessLabel(null), 'authSaved')
  assert.equal(accessLabel(fresh), 'authVerified')
  assert.equal(accessLabel({ ...fresh, freshness: 'stale' }), 'checkUnavailable')
  assert.equal(accessLabel({ message: 'quota-refresh-failed' }), 'checkUnavailable')
  assert.equal(accessLabel({ diagnostic: { stage: 'usage', reason: 'http', status: 401 } }), 'checkRejected')
  assert.equal(accessLabel({ message: 'quota-token-rejected' }), 'checkRejected')
  assert.equal(accessLabel({ message: 'quota-reauth-required' }), 'authRequired')
  assert.equal(accessLabel({ message: 'quota-signed-out' }), 'authRequired')
  assert.equal(accessLabel({ diagnostic: { stage: 'credentials', reason: 'read' } }), 'CREDENTIAL_READ_FAILED')
})

test('permanent errors are not temporary or auto-retried; diagnostic cause and status are visible', () => {
  const f = fixture(), t = key => key
  for (const reason of ['write', 'invalid', 'changed']) {
    const card = { message: 'quota-refresh-failed', diagnostic: { stage: 'credentials', reason, status: 500, attempt: 1 } }
    assert.notEqual(f.accessLabel(card), 'checkUnavailable')
    assert.notEqual(f.quotaMessage(t, card), 'quota-refresh-failed')
    assert.equal(f.autoCheck(card), false)
    assert.equal(f.diagnosticSummary(t, card.diagnostic), `stage-credentials · reason-${reason} · HTTP 500`)
  }
  assert.equal(f.autoCheck({ diagnostic: { stage: 'credentials', reason: 'timeout', attempt: 1 } }), true)
})

test('clipboard uses only allow-listed diagnostic enums and numbers and handles denied access', async () => {
  const f = fixture(), writes = []
  const data = { stage: 'usage', reason: 'http', status: 429, retryAt: 123456, attempt: 2 }
  assert.equal(await f.copyDiagnostic(data), 'copyFailed')
  f.navigator.clipboard = { writeText: async text => writes.push(JSON.parse(text)) }
  assert.equal(await f.copyDiagnostic({ ...data, label: 'private', detail: 'raw', id: 'private' }), 'copied')
  assert.deepEqual(writes[0], data)
  assert.equal(await f.copyDiagnostic({ ...data, stage: 'private' }), 'copyFailed')
  await f.copyDiagnostic({ ...data, reason: 'private', status: 'raw', retryAt: {}, attempt: 'private' })
  assert.deepEqual(writes[1], { stage: 'usage', reason: 'unknown', status: null, retryAt: null, attempt: 0 })
  f.navigator.clipboard.writeText = async () => { throw new Error('denied') }
  assert.equal(await f.copyDiagnostic(data), 'copyFailed')
})
