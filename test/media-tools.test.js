import assert from 'node:assert/strict'
import test from 'node:test'
import { installMediaTools } from '../multi/media-tools.js'

const ASTRA = 'gpt-6.3-astra'
const DENIED = /Do not retry\. Ask the owner to upload/

function fixture(authorize = () => true) {
  const route = { provider: 'chatgpt-session', model: ASTRA }
  const turn = { openTurnStartSeq: 10, lastStepBoundary: { kind: 'start', seq: 11 } }
  const owner = { seq: 12, type: 'user/message', surfaceOp: 'append', data: { source: { kind: 'user', rpcId: 'owner' } } }
  const session = {
    id: 'chat', header: {}, surface: { nodes: [12] }, seq: 18,
    requestHeader: () => ({ config: route }), isOwnSeq: () => true,
    readEvents: async () => [owner, { type: 'user/message', data: { source: { kind: 'runtime-context' } } }],
  }
  const agent = { id: session.id, status: 'running', session, model: { current: () => route } }
  const agents = { get: id => id === agent.id ? agent : undefined, currentInitiator: () => agent, turnBoundaryOf: () => turn }
  const calls = [], controller = new AbortController()
  let registry, unload
  const ctx = { agents, tools: { include: r => { registry = r } }, effect: fn => { unload = fn() } }
  installMediaTools(ctx, input => { calls.push(input); return authorize(input) })
  const tools = registry.getAll(agent)
  const toolStep = { agent, declares: definition => tools.includes(definition) }
  const run = (name = 'listen_audio', args = {}, changes = {}) => {
    const definition = tools.find(t => t.name === name)
    return definition.execute(args, { agent, name, definition, callId: 'id-123', rootCallId: 'id-123',
      signal: controller.signal, toolStep, ...changes })
  }
  return { ctx, agent, agents, registry, route, turn, owner, session, controller, run, calls, tools, unload }
}

test('media tools: stable declarations only for live session Astra agents and known context routes', () => {
  const { agent, registry, route, tools } = fixture()
  assert.deepEqual(tools.map(t => t.name), ['listen_audio', 'view_video'])
  assert.equal(registry.get('unknown', agent), undefined)
  for (const model of [ASTRA, ASTRA + '--ctx-500k', ASTRA + '--ctx-872k']) {
    route.model = model
    for (const tool of tools) {
      assert.equal(registry.get(tool.name, agent), tool)
      assert.equal(tool.host, 'independent')
      assert.equal(tool.parameters.additionalProperties, false)
      assert.deepEqual(Object.keys(tool.parameters.properties), tool.name === 'listen_audio' ? ['part'] : [])
    }
  }
  for (const model of ['gpt-6.2-astra', 'gpt-6.2-sol', ASTRA + '--ctx-272k', ASTRA + '-test']) {
    route.model = model
    assert.deepEqual(registry.getAll(agent), [])
    assert.equal(registry.get('listen_audio', agent), undefined)
  }
  route.model = ASTRA
  route.provider = 'openai-codex'
  assert.deepEqual(registry.getAll(agent), [])
  route.provider = 'chatgpt-session'
  assert.deepEqual(registry.getAll({ ...agent }), [])
  for (const header of [{ origin: 'subagent' }, { delegationDepth: 1 }]) {
    agent.session.header = header
    assert.deepEqual(registry.getAll(agent), [])
  }
  assert.doesNotThrow(() => installMediaTools({}, async () => true))
})

test('media tools: authorization has only scope, kind, stable call id, model and cancellation; result contains no file data', async () => {
  for (const [name, kind] of [['listen_audio', 'audio'], ['view_video', 'video']]) {
    const f = fixture()
    f.route.model = ASTRA + '--ctx-500k'
    const value = await f.run(name)
    assert.equal(f.calls.length, 1)
    const { signal, ...request } = f.calls[0]
    assert.deepEqual(request, { sessionId: 'chat', kind, callId: 'id-123', model: f.route.model })
    assert.equal(signal.aborted, false)
    const tool = f.tools.find(t => t.name === name)
    assert.match(value, /Replay requested/)
    assert.deepEqual(tool.output.render({}, value), [{ type: 'text', text: value }])
    assert.deepEqual(f.registry.getAll(f.agent), [])
    await assert.rejects(f.run(name), DENIED)
    assert.equal(f.calls.length, 1)
    f.turn.openTurnStartSeq = 20
    assert.equal(f.registry.get(name, f.agent), tool)
  }
})

test('only listen_audio may request a specific audio part', async () => {
  const f = fixture()
  await f.run('listen_audio', { part: 2 })
  assert.equal(f.calls[0].part, 2)
  for (const part of [0, 3, '2', null, 1.5]) await assert.rejects(fixture().run('listen_audio', { part }), DENIED)
  await assert.rejects(fixture().run('view_video', { part: 2 }), DENIED)
})

test('media tools: no argument can select a file, path, call, session, or account', async () => {
  for (const args of [null, [], 3, 'file', { path: '/private' }, { accountId: 'other' }, { sessionId: 'other' },
    { attachmentId: 'other' }, { callId: 'other' }, { signal: false }]) {
    const f = fixture()
    await assert.rejects(f.run('listen_audio', args), DENIED)
    assert.equal(f.calls.length, 0)
  }
})

test('media tools: reject standalone, nested, undeclared, stale and cancelled invocations', async () => {
  for (const changes of [{ agent: undefined }, { parent: {} }, { rootCallId: 'ptc' }, { toolStep: undefined },
    { callId: '', rootCallId: '' }, { definition: {} }, { signal: AbortSignal.abort() }]) {
    const f = fixture()
    await assert.rejects(f.run('view_video', {}, changes), DENIED)
    assert.equal(f.calls.length, 0)
  }
  for (const change of [f => { f.agent.status = 'idle' }, f => { f.agents.currentInitiator = () => undefined },
    f => { f.agents.get = () => ({ ...f.agent }) }, f => { f.session.header.origin = 'subagent' },
    f => { f.turn.lastStepBoundary.kind = 'end' }, f => { f.turn.openTurnStartSeq = null },
    f => { f.route.model = 'gpt-6.2-astra' }, f => { f.session.requestHeader = () => ({ config: { ...f.route, provider: 'other' } }) }]) {
    const f = fixture(); change(f)
    await assert.rejects(f.run(), DENIED)
    assert.equal(f.calls.length, 0)
  }
})

test('media tools: owner input must be current, live and unreplaced; no authority inherited from another turn', async () => {
  for (const change of [f => { f.owner.data.source.principal = {} }, f => { delete f.owner.data.source.rpcId },
    f => { f.session.readEvents = async () => [] }, f => { f.owner.seq = 9 }, f => { f.session.surface.nodes = [] },
    f => { f.owner.surfaceOp = 'replace' }, f => { f.session.isOwnSeq = () => false },
    f => { f.session.readEvents = async () => [f.owner, { type: 'user/message', data: { source: { kind: 'retry' } } }] },
    f => { f.session.readEvents = async () => { f.turn.lastStepBoundary.seq++; return [f.owner] } }]) {
    const f = fixture(); change(f)
    await assert.rejects(f.run(), DENIED)
    assert.equal(f.calls.length, 0)
  }
})

test('media tools: denial is sanitized and consumes the attempt even when two tools race', async () => {
  for (const authorize of [async () => false, () => ({ account: 'private' }), () => { throw Error('private') }]) {
    const f = fixture(authorize)
    const results = await Promise.allSettled([f.run(), f.run('view_video')])
    for (const result of results) {
      assert.equal(result.status, 'rejected')
      assert.match(result.reason.message, DENIED)
      assert.doesNotMatch(result.reason.message, /private/)
    }
    assert.equal(f.calls.length, 1)
    assert.deepEqual(f.registry.getAll(f.agent), [])
  }
})

test('media tools: cancellation, unload or a route change during authorize cannot return a success', async () => {
  for (const change of [f => f.controller.abort(), f => f.unload(), f => { f.route.model = 'gpt-6.2-astra' }]) {
    const f = fixture(async () => { change(f); return true })
    await assert.rejects(f.run(), DENIED)
    assert.equal(f.calls.length, 1)
    assert.ok(f.calls[0].signal.aborted || f.route.model !== ASTRA)
  }
})
