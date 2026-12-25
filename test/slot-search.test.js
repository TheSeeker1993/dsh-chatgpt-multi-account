import assert from 'node:assert/strict'
import test from 'node:test'
import { createHash } from 'node:crypto'
import { Accounts } from '../multi/accounts.js'
import { createChatGPTSearchProvider } from '../search/provider.js'
import { createSlotSearch } from '../search/slots.js'

const endpoint = 'https://chatgpt.com/backend-api/codex/responses'
const identity = (account, generation) => createHash('sha256').update(JSON.stringify([account, generation])).digest('hex')
const tick = () => new Promise(resolve => setImmediate(resolve))
const grant = issuer => ({ kind: 'grant', payload: { type: 'oauth', accountId: issuer, access: 'synthetic-' + issuer,
  refresh: 'private', expires: Date.now() + 3600000 } })
const input = ({ account, generation }, query = 'neutral') => ({ account, generation, query, maxResults: 3, budgetMs: 2000 })
const signal = () => new AbortController().signal
const safe = code => error => error.message === code && error.code === code && error.cause === undefined

async function fixture(t, hooks = {}) {
  const rows = new Map([['a', { label: 'A' }], ['b', { label: 'B' }], ['legacy', { label: 'L' }]])
  const sessions = new Map([['original', { accountId: 'b' }]])
  const records = new Map(), versions = new Map()
  const counts = { deepseek: 0, agent: 0, streams: 0, posts: [] }
  const credentials = {
    readRecord: async key => structuredClone(records.get(key)),
    describeRecord: async key => ({ configured: records.has(key) }),
    modifyRecord: async (key, fn) => {
      const next = await fn(structuredClone(records.get(key)))
      if (next) { records.set(key, next); void dir.changed(key) }
      return structuredClone(records.get(key))
    },
  }
  const accounts = new Accounts({ credentials, domain: { table: name => name === 'accounts' ? rows : sessions } })
  for (const id of rows.keys()) records.set(accounts.key(id), grant('issuer-' + id))
  const table = { get: id => versions.get(id), put: async (id, value) => versions.set(id, value), delete: async id => versions.delete(id) }
  const hosted = createChatGPTSearchProvider({ agents: { currentInitiator() { counts.agent++; throw Error('no initiator allowed') } },
    web: { search() { counts.deepseek++; throw Error('no default web dispatch') } } }, accounts, {
    createModels({ credentials: store }) {
      return { setProvider() {}, getModel(provider, id) { assert.equal(provider, 'openai-codex'); assert.equal(id, 'gpt-6.1-sol'); return { id } },
        async *stream(model, context, options) {
          counts.streams++
          assert.equal(options.maxRetries, 0); assert.equal(options.transport, 'sse')
          assert.equal(options.onPayload({}).tool_choice.type, 'web_search')
          assert.equal(context.messages.length, 1)
          await hooks.beforeRead?.(store, options)
          const value = await store.read('openai-codex')
          const headers = { authorization: 'Bearer ' + value.access, 'chatgpt-account-id': value.accountId }
          await hooks.beforeSend?.(headers, options)
          const send = () => options.fetch(endpoint, { method: 'POST', headers, body: context.messages[0].content })
          await send()
          if (hooks.retry) await send()
          if (!hooks.unconfirmed) options.onProviderStreamEvent({ type: 'response.output_item.done', item: {
            type: 'web_search_call', status: 'completed', action: { sources: hooks.sources ?? [{ url: `https://${value.accountId}.example/` }] },
          } })
          yield { type: 'text_delta', delta: 'private model text https://fake.example/' }
          yield { type: 'done', message: { content: [], stopReason: 'stop' } }
        } }
    },
    openaiCodexProvider: () => ({}),
    async fetch(url, init) {
      assert.equal(url, endpoint); assert.equal(init.redirect, 'error')
      counts.posts.push([init.headers['chatgpt-account-id'], init.body])
      await hooks.post?.(init)
      return new Response('private response', { status: hooks.status ?? 200 })
    },
  })
  let dir = createSlotSearch(accounts, table, hosted)
  await dir.initialize()
  t.after(async () => {
    hosted.dispose(); await dir.dispose()
    assert.equal(counts.deepseek, 0); assert.equal(counts.agent, 0)
    assert.deepEqual([...sessions], [['original', { accountId: 'b' }]])
    assert.equal(accounts.activeSessions.size, 0)
    assert.ok([...accounts.activeAccounts.values()].every(n => n === 0))
  })
  return { accounts, records, versions, table, counts, hosted, get dir() { return dir }, get api() { return dir.api },
    async restart() { await dir.dispose(); dir = createSlotSearch(accounts, table, hosted); await dir.initialize() },
    set(id, record) { const key = accounts.key(id); records.set(key, record); return dir.changed(key) },
  }
}

test('Gateway 1.9 contract: synchronous detached list, exact labels, stable refresh/restart, no credential data', async t => {
  const f = await fixture(t)
  assert.deepEqual(Object.keys(f.api).sort(), ['listSlots', 'searchSlot', 'version']); assert.equal(f.api.version, 1)
  const slots = f.api.listSlots()
  assert.deepEqual(slots.map(x => x.account), ['chatgpt:a', 'chatgpt:b', 'chatgpt:legacy'])
  for (const s of slots) {
    assert.deepEqual(Object.keys(s).sort(), ['account', 'generation', 'ready'])
    assert.match(s.generation, /^[a-zA-Z0-9_-]{16,128}$/); assert.equal(s.ready, true)
    assert.equal(f.dir.labels().get(s.account.slice(8)), identity(s.account, s.generation).slice(0, 8))
  }
  assert.doesNotMatch(JSON.stringify([slots, [...f.versions]]), /private|issuer|synthetic/)
  const [a] = slots; f.api.listSlots()[0].generation = 'other'
  const rotated = grant('issuer-a'); rotated.payload.refresh = 'new'; rotated.payload.access = 'new'
  await f.set('a', rotated); await f.restart()
  assert.deepEqual(f.api.listSlots()[0], a)
  assert.equal(f.counts.streams, 0)
})

test('two slots overlap without initiators, ambient search, overwritten bindings or a second call per slot', async t => {
  const both = Promise.withResolvers(), resume = Promise.withResolvers()
  let entered = 0
  const f = await fixture(t, { post: async () => { if (++entered === 2) both.resolve(); await resume.promise } })
  const [a, b] = f.api.listSlots()
  const pa = f.api.searchSlot(input(a, 'alpha'), signal()), pb = f.api.searchSlot(input(b, 'beta'), signal())
  await both.promise
  try {
    assert.throws(() => f.accounts.assertIdle('a'), { code: 'ACCOUNT_BUSY' })
    await assert.rejects(f.api.searchSlot(input(a), signal()), safe('LIMIT'))
  } finally { resume.resolve() }
  const outputs = await Promise.all([pa, pb])
  for (const [i, s] of [a, b].entries()) assert.deepEqual(outputs[i], { account: s.account, generation: s.generation, completed: true,
    sources: [{ url: `https://issuer-${s.account.slice(8)}.example/` }], truncated: false })
  assert.deepEqual(f.counts.posts.sort(), [['issuer-a', 'alpha'], ['issuer-b', 'beta']])
})

test('A → B → A, sign-out and replacement across restart permanently invalidate older permissions', async t => {
  const f = await fixture(t), [a] = f.api.listSlots()
  const first = f.set('a', grant('another'))
  assert.equal(f.api.listSlots()[0].ready, false)
  assert.equal(f.dir.labels().has('a'), false)
  await Promise.all([first, f.set('a', grant('issuer-a'))])
  const now = f.api.listSlots()[0]
  assert.notEqual(now.generation, a.generation)
  await assert.rejects(f.api.searchSlot(input(a), signal()), safe('REVOKED'))
  await f.set('a', undefined); assert.ok(!f.api.listSlots().some(s => s.account === a.account))
  await f.set('a', grant('issuer-a')); await assert.rejects(f.api.searchSlot(input(now), signal()), safe('REVOKED'))
  const next = f.api.listSlots()[0]
  f.records.set(f.accounts.key('a'), grant('replacement')); await f.restart()
  await assert.rejects(f.api.searchSlot(input(next), signal()), safe('REVOKED'))
  assert.equal(f.counts.streams, 0)
})

test('identity change while queued, during native auth, on wire or after POST fails closed', async t => {
  for (const mode of ['queued', 'read', 'wire', 'missing', 'post']) {
    const change = () => f.records.set(f.accounts.key('a'), grant('replacement')) // even without an update event
    const f = await fixture(t, { beforeRead: () => { if (mode === 'read') change() },
      beforeSend: headers => { if (mode === 'wire') headers['chatgpt-account-id'] = 'another'; if (mode === 'missing') delete headers.authorization },
      post: () => { if (mode === 'post') change() } })
    const [a] = f.api.listSlots()
    if (mode === 'queued') void f.accounts.exclusive(change)
    await assert.rejects(f.api.searchSlot(input(a), signal()), safe('REVOKED'))
    assert.equal(f.counts.posts.length, mode === 'post' ? 1 : 0)
  }
})

test('slot input is bounded, captured synchronously and cannot supply another provider, endpoint or session', async t => {
  const f = await fixture(t), [a] = f.api.listSlots()
  for (const patch of [{ account: 'provider:deepseek' }, { query: '\n' }, { query: 'x'.repeat(4001) }, { generation: 'short' },
    { maxResults: 0 }, { maxResults: 11 }, { budgetMs: 0 }, { budgetMs: 28001 }, { budgetMs: 3.1 }, { url: 'https://example.com' }, { sessionId: 'other' }]) {
    await assert.rejects(f.api.searchSlot({ ...input(a), ...patch }, signal()), safe('INVALID'))
  }
  const request = input(a), result = f.api.searchSlot(request, signal())
  request.account = 'chatgpt:b'; request.query = 'other'
  await result
  assert.deepEqual(f.counts.posts, [['issuer-a', 'neutral']])
})

test('only completed searches return public structured sources; empty proof differs from ordinary prose', async t => {
  const sources = [{ url: 'http://127.0.0.1/' }, { url: 'https://a.internal/' }, { url: 'https://one.example/?token=private' },
    { url: 'https://one.example/#secret', title: 'Result', extra: 'private' }, { url: 'https://one.example/' },
    { url: 'https://two.example/', title: 'Bearer private' }]
  const f = await fixture(t, { sources }), [a] = f.api.listSlots()
  const result = await f.api.searchSlot(input(a), signal())
  assert.deepEqual(result.sources, [{ url: 'https://one.example/', title: 'Result' }, { url: 'https://two.example/' }])
  assert.equal(result.truncated, true); assert.doesNotMatch(JSON.stringify(result), /secret|private|Bearer|fake|issuer|content/)
  const g = await fixture(t, { sources: [] })
  assert.deepEqual((await g.api.searchSlot(input(g.api.listSlots()[0]), signal())).sources, [])
  for (const [hooks, code] of [[{ unconfirmed: true }, 'UNCONFIRMED'], [{ status: 429 }, 'LIMIT'], [{ status: 503 }, 'FAILED'], [{ retry: true }, 'FAILED']]) {
    const h = await fixture(t, hooks)
    await assert.rejects(h.api.searchSlot(input(h.api.listSlots()[0]), signal()), safe(code))
    assert.equal(h.counts.posts.length, 1)
  }
})

test('deadline includes queue time; cancelled work never dispatches when the gate reopens', async t => {
  const f = await fixture(t), [a] = f.api.listSlots()
  const blocked = Promise.withResolvers(), work = f.accounts.exclusive(() => blocked.promise)
  try {
    await assert.rejects(f.api.searchSlot({ ...input(a), budgetMs: 15 }, signal()), safe('TIMEOUT'))
    await assert.rejects(f.api.searchSlot(input(a), AbortSignal.abort(Error('private'))), safe('ABORTED'))
  } finally { blocked.resolve(); await work }
  await tick(); assert.equal(f.counts.streams, 0)
})

test('cancellation is prompt but a noncooperative operation retains the account until quiescent', async t => {
  const start = Promise.withResolvers(), end = Promise.withResolvers()
  const f = await fixture(t, { post: async () => { start.resolve(); await end.promise } })
  const controller = new AbortController(), [a] = f.api.listSlots()
  const search = f.api.searchSlot(input(a), controller.signal)
  await start.promise; controller.abort(Error('private'))
  await assert.rejects(search, safe('ABORTED'))
  assert.throws(() => f.accounts.assertIdle('a'), { code: 'ACCOUNT_BUSY' })
  end.resolve(); await tick(); f.accounts.assertIdle('a')
  assert.equal(f.counts.posts.length, 1)
})

test('unreadable credentials and failed binding writes cannot silently resurrect the old permission', async t => {
  for (const [object, method] of [['credentials', 'readRecord'], ['table', 'put']]) {
    const f = await fixture(t), [a] = f.api.listSlots()
    const target = object === 'table' ? f.table : f.accounts.credentials
    const original = target[method]
    target[method] = async () => { throw Error('private') }
    await f.set('a', grant('replacement'))
    assert.ok(!f.dir.labels().has('a')); assert.ok(f.dir.labels().has('b'))
    target[method] = original
    await f.set('a', grant('issuer-a'))
    assert.notEqual(f.api.listSlots()[0].generation, a.generation)
    await assert.rejects(f.api.searchSlot(input(a), signal()), safe('REVOKED'))
  }
})

test('listSlots is memory-only and its ready flag tracks authorization and expiry without refresh', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() })
  const f = await fixture(t), g = grant('issuer-legacy')
  delete g.payload.refresh; await f.set('legacy', g)
  f.accounts.credentials.readRecord = async () => assert.fail('listSlots must not read credentials')
  f.accounts.authorizing.add('b')
  assert.equal(f.api.listSlots()[1].ready, false); assert.equal(f.dir.labels().has('b'), false)
  assert.equal(f.api.listSlots()[2].ready, true)
  t.mock.timers.tick(3600000)
  assert.equal(f.api.listSlots()[2].ready, false)
})

test('a same-subscription native refresh can finish inside the reservation; a replaced issuer cannot', async t => {
  const f = await fixture(t, { beforeRead: async store => {
    await store.modify('openai-codex', async current => ({ ...current, access: 'rotated', expires: Date.now() + 3600000 }))
  } })
  const [a] = f.api.listSlots()
  const result = await f.api.searchSlot(input(a), signal())
  assert.equal(result.generation, a.generation); assert.equal(f.counts.posts.length, 1)
  const g = await fixture(t, { beforeRead: async store => {
    try { await store.read('openai-codex') } catch { throw Error('wrapped') }
  } })
  const read = g.accounts.credentials.readRecord
  let calls = 0
  g.accounts.credentials.readRecord = async key => ++calls === 2 ? grant('other') : read(key)
  await assert.rejects(g.api.searchSlot(input(g.api.listSlots()[0]), signal()), safe('REVOKED'))
  assert.equal(g.counts.posts.length, 0)
})

test('unload cancels slot work and never reuses a detached service reference', async t => {
  const start = Promise.withResolvers()
  const f = await fixture(t, { post: init => new Promise(resolve => {
    start.resolve(); init.signal.addEventListener('abort', resolve, { once: true })
  }) })
  const old = f.api, request = input(old.listSlots()[0]), work = old.searchSlot(request, signal())
  await start.promise; await f.dir.dispose()
  await assert.rejects(work, safe('ABORTED')); await tick()
  assert.deepEqual(old.listSlots(), []); await assert.rejects(old.searchSlot(request, signal()), safe('OFFLINE'))
  f.accounts.assertIdle('a')
})
