import assert from 'node:assert/strict'
import test from 'node:test'
import { contextProfiles, contextRoutes } from '../multi/context-windows.js'
import { createRoutingAdapter, MODEL_IDS, SESSION_PROVIDER } from '../multi/routing.js'
import { applyChatDefaults } from '../multi/defaults-host.js'

const base = 'gpt-6.3-astra'
const large = base + '--ctx-872k'
const routes = contextRoutes(MODEL_IDS)

test('only two local variants per supported model, never a 5.5 or arbitrary alias', () => {
  for (const id of MODEL_IDS) {
    const descriptors = routes.list({ id, name: id })
    assert.equal(descriptors.length, id === 'gpt-5.5' ? 1 : 3)
    for (const model of descriptors.slice(1)) {
      assert.equal(routes.base(model.id), id)
      assert.equal(routes.get(model.id).size, model.context.contextWindow)
    }
  }
  for (const invalid of [base + '--ctx-272k', base + '--ctx-999k', 'gpt-6.2-sol--ctx-500k', 'gpt-5.5--ctx-872k', 'other--ctx-872k']) assert.equal(routes.get(invalid), undefined)
})

test('per-call windows leave the shared model, other models, cost and output tokens intact', () => {
  const first = Object.freeze({ id: base, contextWindow: 272000, maxTokens: 128000, cost: { input: 8 } })
  const second = { id: 'gpt-6.2-sol', contextWindow: 500000 }
  const profiles = new Map([['openai-codex', { piProvider: { getModels: () => [first, second] } }]])
  const read = profiles => profiles.get('openai-codex').piProvider.getModels()
  const a = contextProfiles(profiles, routes.get(large))
  const b = contextProfiles(profiles, routes.get(base + '--ctx-500k'))
  assert.deepEqual(read(a)[0], { ...first, contextWindow: 872000 })
  assert.equal(read(a)[1], second)
  assert.equal(read(b)[0].contextWindow, 500000)
  assert.equal(read(profiles)[0], first)
})

test('context variants resolve per chat and never reach Codex, replay, image target or another account', async () => {
  const released = [], calls = []
  const adapter = createRoutingAdapter({
    LlmAdapter: class {},
    metadataAdapter: { imageRequestTarget: (_, model) => model },
    checkMode: async (account, identity, model, mode, signal, size) => {
      assert.equal(model, base); assert.equal(identity, account); assert.equal(size, 872000)
      if (account !== 'a') throw Error('unavailable')
    },
    makeAccountAdapter: (id, variant) => ({ prepareCall: async (_, model) => {
      assert.equal(model, base)
      return { async *stream(request) { calls.push({ request, variant, id }); yield { type: 'finish' } } }
    } }),
  }, { acquireSession: async id => ({ accountId: id, release: () => released.push(id) }), credentialStore: id => id })
  const source = Object.freeze({ provider: SESSION_PROVIDER, model: large })
  const run = (model, sessionId) => Array.fromAsync(adapter.stream({ model, sessionId, provider: SESSION_PROVIDER, messages: [{ role: 'assistant', source }] }))
  assert.equal(adapter.imageRequestTarget(SESSION_PROVIDER, large), base)
  await Promise.all([run(large, 'a'), run(base, 'b')])
  await assert.rejects(run(large, 'b'), /unavailable/)
  await assert.rejects(run(base + '--ctx-999k', 'a'), { code: 'UNKNOWN_MODEL' })
  assert.equal(released.length, 4); assert.equal(calls.length, 2)
  assert.equal(calls.find(c => c.id === 'a').variant.route.size, 872000)
  assert.equal(calls.find(c => c.id === 'b').variant, undefined)
  for (const { request } of calls) {
    assert.equal(request.model, base); assert.equal(request.messages[0].source.model, base)
  }
  assert.equal(source.model, large)
})

test('an injected context variant in saved defaults cannot bind a new session', async () => {
  await assert.rejects(applyChatDefaults({ snapshot: async () => ({ enabled: true, model: large }) }, {}, {}), { code: 'INVALID_MODEL' })
})
