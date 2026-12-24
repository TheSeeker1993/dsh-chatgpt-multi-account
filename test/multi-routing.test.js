import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRoutingAdapter, SESSION_PROVIDER, commonProfiles, MODEL_IDS } from '../multi/routing.js'

function fixture({ fail = false, checkMode, now } = {}) {
  const events = []
  const bindings = new Map([['s1', 'a'], ['s2', 'b']])
  const metadataAdapter = {
    prepareCall: async (_p, id) => ({ model: { provider: 'openai-codex', id, name: id } }),
    resolveModel: async (_p, id) => ({ provider: 'openai-codex', id, name: id }),
    listModels: async () => [{ provider: 'openai-codex', id: 'model' }],
    providerRetryPolicy: () => ({}),
  }
  const adapter = createRoutingAdapter({
    LlmAdapter: class {}, LlmError: { fromFailure: failure => Object.assign(new Error(failure.message), { failure }) }, metadataAdapter, checkMode, now,
    makeAccountAdapter: (store, variant) => ({
      prepareCall: async (_p, model) => ({
        stream: async function* (options) {
          events.push({ store, model, options, variant })
          if (fail) throw new Error('provider failed')
          yield { account: store.id }
          yield { type: 'finish', replayState: { response: { id: 'native-response' }, blocks: [] } }
        },
      }),
    }),
  }, {
    credentialStore: id => ({ id }),
    acquireSession: async id => {
      if (!bindings.has(id)) throw Object.assign(new Error('select account'), { code: 'SESSION_ACCOUNT_REQUIRED' })
      const accountId = bindings.get(id)
      events.push(`acquire:${id}:${accountId}`)
      return { accountId, release: () => events.push(`release:${id}:${accountId}`) }
    },
  })
  return { adapter, bindings, events }
}
const request = id => Object.freeze({ provider: SESSION_PROVIDER, model: 'model', sessionId: id,
  messages: Object.freeze([{ role: 'assistant', source: Object.freeze({ kind: 'model', provider: SESSION_PROVIDER, model: 'model', replayState: { version: 1 } }), content: [] }]) })

test('count retained user and tool occurrences before dispatch and release the lease on offload', async () => {
  const { adapter, events } = fixture()
  const image = Object.freeze({ type: 'image', attachment: { attachmentId: 'same' } })
  const send = n => Array.fromAsync(adapter.stream({ ...request('s1'), messages: [
    { role: 'user', content: [{ ...image, offloaded: true }, image] }, { role: 'tool', content: Array(n - 1).fill(image) },
  ] }))
  for (const [n, expected] of [[51, 10], [53, 10], [60, 10], [61, 20], [120, 70]]) {
    await assert.rejects(send(n), e => e.failure.code === 'IMAGE_OFFLOAD_REQUIRED' && e.failure.offloadImages === expected)
    assert.deepEqual(events.splice(0), ['acquire:s1:a', 'release:s1:a'])
  }
  await send(50)
  assert.equal(events.length, 3)
})

test('parallel sessions use separate stores and preserve durable request', async () => {
  const { adapter, events } = fixture()
  const original = request('s1')
  const [a, b] = await Promise.all([Array.fromAsync(adapter.stream(original)), Array.fromAsync(adapter.stream(request('s2')))])
  assert.equal(a[0].account, 'a')
  assert.equal(b[0].account, 'b')
  assert.equal(original.provider, SESSION_PROVIDER)
  assert.equal(original.messages[0].source.provider, SESSION_PROVIDER)
  const dispatch = events.filter(e => typeof e === 'object')
  assert.equal(dispatch[0].options.provider, 'openai-codex')
  assert.equal(dispatch[0].options.messages[0].source.provider, 'openai-codex')
  assert.equal(events.filter(e => typeof e === 'string' && e.startsWith('release')).length, 2)
})

test('Persistent keeps its original deadline across tool calls and releases on expiry; new turns start fresh', async () => {
  let time = 1
  const { adapter, events } = fixture({ now: () => time, checkMode: async () => 'disabled' })
  const turn = id => ({ ...request('s1'), model: 'gpt-6.3-astra', reasoningEffort: 'persistent', messages: [{ role: 'user', id }] })
  const run = async options => {
    await Array.fromAsync(adapter.stream(options))
    return events.findLast(event => event.variant)?.variant.deadline
  }
  const original = turn('first')
  const deadline = await run(original)
  assert.equal(deadline, 86400001)
  time += 3600000
  assert.equal(await run({ ...original, messages: [...original.messages, { role: 'tool' }] }), deadline)
  assert.equal(original.reasoningEffort, 'persistent')
  time = deadline
  await assert.rejects(run(original), { code: 'REASONING_DEADLINE_EXCEEDED' })
  assert.equal(events.at(-1), 'release:s1:a')
  assert.equal(await run(turn('second')), deadline + 86400000)
})

test('active Persistent stream survives a long pause, stops at deadline or user abort, and releases its lease', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { adapter, events } = fixture({ now: () => 0, checkMode: async () => 'disabled' })
  const run = (id, signal) => adapter.stream({ ...request('s1'), signal, model: 'gpt-6.3-astra', reasoningEffort: 'persistent', messages: [{ role: 'user', id }] })
  const first = run('a')
  await first.next()
  const signal = events.find(e => e.variant).options.signal
  t.mock.timers.tick(86400000 - 1)
  assert.equal(signal.aborted, false)
  t.mock.timers.tick(1)
  assert.equal(signal.aborted, true)
  await assert.rejects(first.next(), { code: 'REASONING_DEADLINE_EXCEEDED' })
  assert.equal(events.at(-1), 'release:s1:a')
  const caller = new AbortController()
  const second = run('b', caller.signal)
  await second.next()
  caller.abort()
  await assert.rejects(second.next(), { name: 'AbortError' })
  assert.equal(events.at(-1), 'release:s1:a')
})

test('identity-free input does not lock subsequent user messages to an expired deadline', async () => {
  let time = 0
  const { adapter } = fixture({ now: () => time, checkMode: async () => 'disabled' })
  const run = id => Array.fromAsync(adapter.stream({ ...request('s1'), model: 'gpt-6.3-astra', reasoningEffort: 'persistent', messages: [{ role: 'user', id }] }))
  await run(undefined)
  time += 86400001
  await run('new-user-message')
})

test('special mode is private to the checked dispatch and rejected modes do not generate', async () => {
  const { adapter, events } = fixture({ checkMode: async (account, identity, model, mode) => {
    assert.equal(account, identity)
    if (account !== 'a') throw Error('unavailable')
    assert.equal(mode, 'ultra')
    return 'xhigh'
  } })
  const run = (id, reasoningEffort) => Array.fromAsync(adapter.stream({ ...request(id), model: 'gpt-6.2-sol', reasoningEffort }))
  await Promise.all([run('s1', 'ultra'), run('s1', 'medium')])
  await assert.rejects(run('s2', 'ultra'), /unavailable/)
  assert.equal(events.at(-1), 'release:s2:b')
  const calls = events.filter(event => event.options)
  assert.equal(calls.length, 2)
  assert.equal(calls.find(c => !c.variant).options.reasoningEffort, 'medium')
  assert.deepEqual(calls.find(c => c.variant).variant, { mode: 'ultra', wire: 'xhigh', model: 'gpt-6.2-sol' })
})

test('binding is captured once and lease releases on early consumer return', async () => {
  const { adapter, bindings, events } = fixture()
  const iterator = adapter.stream(request('s1'))[Symbol.asyncIterator]()
  assert.equal((await iterator.next()).value.account, 'a')
  bindings.set('s1', 'b')
  await iterator.return()
  assert.equal(events.at(-1), 'release:s1:a')
  assert.equal(events.filter(e => typeof e === 'object').length, 1)
})

test('provider errors release lease and missing selection never dispatches', async () => {
  const { adapter, events } = fixture({ fail: true })
  await assert.rejects(Array.fromAsync(adapter.stream(request('s1'))), /provider failed/)
  assert.equal(events.at(-1), 'release:s1:a')
  await assert.rejects(Array.fromAsync(adapter.stream(request('unbound'))), { code: 'SESSION_ACCOUNT_REQUIRED' })
  await assert.rejects(Array.fromAsync(adapter.stream({ ...request('s1'), sessionId: undefined })), { code: 'SESSION_ACCOUNT_REQUIRED' })
  assert.equal(events.filter(e => typeof e === 'object').length, 1)
})

test('abort after acquisition releases without provider dispatch', async () => {
  const controller = new AbortController()
  let released = false
  const adapter = createRoutingAdapter({ LlmAdapter: class {}, metadataAdapter: {}, makeAccountAdapter: () => { throw Error('must not dispatch') } }, {
    acquireSession: async () => { controller.abort(); return { accountId: 'a', release() { released = true } } },
  })
  await assert.rejects(Array.fromAsync(adapter.stream({ ...request('s1'), signal: controller.signal })), { name: 'AbortError' })
  assert.equal(released, true)
})

test('native replay is account-tagged and stripped after account switch', async () => {
  const { adapter, events, bindings } = fixture()
  const chunks = await Array.fromAsync(adapter.stream(request('s1')))
  const replayState = chunks.at(-1).replayState
  assert.equal(replayState.response.gptLinkAccount, 'a')
  const history = { ...request('s1'), messages: [{ role: 'assistant', content: [], source: {
    kind: 'model', provider: SESSION_PROVIDER, model: 'model', replayState,
  } }] }
  await Array.fromAsync(adapter.stream(history))
  assert.deepEqual(events.filter(e => typeof e === 'object').at(-1).options.messages[0].source.replayState.response, { id: 'native-response' })
  bindings.set('s1', 'b')
  await Array.fromAsync(adapter.stream(history))
  assert.equal(events.filter(e => typeof e === 'object').at(-1).options.messages[0].source.replayState, undefined)
})

test('catalog/prepare metadata exposes outer route without account lookup', async () => {
  const { adapter } = fixture()
  assert.equal((await adapter.prepareCall(SESSION_PROVIDER, 'model')).model.provider, SESSION_PROVIDER)
  assert.equal((await adapter.listModels())[0].provider, SESSION_PROVIDER)
})

test('common profile narrows catalog and provides immutable effort overrides', () => {
  const native = { getModels: () => MODEL_IDS.map(id => ({ id, provider: 'openai-codex', reasoning: true })) }
  const profile = commonProfiles(native, () => ({})).get('openai-codex')
  assert.equal(profile.piProvider.getModels().length, MODEL_IDS.length)
  assert.equal(profile.requestImageBudgetCount, 20)
  assert.equal(profile.maxImageBytes, 1048576)
  assert.equal(profile.requestImageMaxBytes, profile.maxImageBytes)
  assert.equal(profile.piProvider.getModels()[0].thinkingLevelMap.minimal, null)
  assert.equal(profile.piProvider.getModels()[0].thinkingLevelMap.xhigh, 'xhigh')
  assert.ok(Object.isFrozen(profile))
  assert.throws(() => commonProfiles({ getModels: () => [] }, () => ({})), { code: 'UNKNOWN_MODEL' })
})
