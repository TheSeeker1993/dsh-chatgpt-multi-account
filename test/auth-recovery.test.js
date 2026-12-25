import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Accounts } from '../multi/accounts.js'
import { createAccountServices } from '../multi/auth.js'

// Match credentials-local in DSH rc.5: reads use memory but all credential
// writes (including different account keys) queue on one document.
test('three expired accounts: cancel a queued quota refresh for login, never replay after a late lock', { timeout: 5000 }, async t => {
  const tables = { accounts: new Map(), sessions: new Map() }, records = new Map(), flows = new Map()
  const started = Promise.withResolvers(), release = Promise.withResolvers(), queued = Promise.withResolvers()
  let tail = Promise.resolve(), writes = 0, services, loginKey
  const refreshed = []
  const credentials = {
    readRecord: async key => structuredClone(records.get(key)),
    describeRecord: async key => ({ configured: records.has(key) }),
    modifyRecord(key, fn) {
      if (++writes === 3) queued.resolve()
      const task = tail.then(async () => {
        const next = await fn(structuredClone(records.get(key)))
        if (next !== undefined) records.set(key, next)
        return structuredClone(records.get(key))
      })
      tail = task.catch(() => {})
      return task
    },
  }
  const accounts = new Accounts({ credentials, domain: { table: name => ({ get: id => tables[name].get(id),
    put: async (id, value) => tables[name].set(id, value), entries: () => tables[name].entries() }) },
    isRefreshing: id => services.isRefreshing(id) })
  const ctx = {
    on() {}, loader: { async import() { return {
      openaiCodexProvider: () => ({}),
      createModels: ({ credentials: store }) => ({ setProvider() {}, async getAuth() {
        return store.modify('openai-codex', async current => {
          refreshed.push(current.accountId)
          if (current.accountId === 'A') { started.resolve(); await release.promise }
          throw Error('OpenAI Codex token refresh failed (401): {"error":"invalid_grant"}')
        })
      } }),
    } } },
    authorization: {
      registerFlow(flow) { flows.set(flow.key, flow); return () => flows.delete(flow.key) },
      describe: key => flows.has(key) ? { methods: [{ id: 'oauth' }], inFlight: false } : undefined,
      async begin({ key }) { loginKey = key; throw Error('preflight failed before settled') }, cancel() {},
    },
  }
  services = await createAccountServices(ctx, accounts)
  t.after(() => { release.resolve(); services.dispose() })
  const ids = await Promise.all(['A', 'B', 'C'].map(async name => {
    const id = await accounts.create(name)
    records.set(accounts.key(id), { kind: 'grant', payload: { type: 'oauth', accountId: name, access: 'expired', refresh: 'fake-' + name, expires: 0 } })
    return id
  }))
  const [a, b, c] = ids
  const reads = ids.map(id => services.entry(id).quota.read())
  await Promise.all([started.promise, queued.promise])
  assert.equal((await accounts.snapshot()).accounts.length, 3)
  await services.start(b)
  assert.equal(loginKey, accounts.key(b), 'blocked first writer did not prevent interactive login')
  assert.equal((await reads[1]).message, 'quota-stopped')
  assert.equal(accounts.activeAccounts.get(b), 0)
  assert.equal(accounts.authorizing.has(b), false, 'failed preflight must not leave the account busy')
  assert.equal((await services.entry(b).login.status()).code, 'login-failed')
  assert.throws(() => accounts.assertIdle(a), { code: 'ACCOUNT_BUSY' })
  release.resolve(); await Promise.all(reads); await tail
  assert.deepEqual(refreshed, ['A', 'C'], 'queued B must not run after management took priority')
  assert.equal((await reads[2]).message, 'quota-reauth-required')
  accounts.assertIdle(c)
})
