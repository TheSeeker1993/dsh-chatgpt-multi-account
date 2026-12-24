import assert from 'node:assert/strict'
import test from 'node:test'
import { createMediaReplay } from '../multi/media-replay.js'

function fixture() {
  const ref = { name: 'owner.ogg', attachmentId: 'original', bytes: 42 }
  const block = { type: 'file', attachment: ref }
  const upload = { seq: 4, type: 'user/message', surfaceOp: 'append', data: {
    id: 'human', source: { kind: 'user', rpcId: 'rpc' }, content: [block] } }
  const tool = { role: 'tool', id: 'receipt', toolCallId: 'listen', source: { kind: 'tool', callId: 'listen' } }
  const receipt = { seq: 11, type: 'tool/result', surfaceOp: 'append', data: { message: structuredClone(tool) } }
  const before = { type: 'step/start', seq: 8 }, after = { type: 'step/start', seq: 13 }
  const events = [upload, before, receipt, after]
  const session = { id: 's', seq: 14, surface: { nodes: [4, 11] }, isOwnSeq: () => true,
    readEvents: async (start, end) => events.filter(e => e.seq >= start && e.seq < end) }
  const turn = 7, step = { kind: 'start', seq: 8 }
  const ctx = { sessions: { get: id => id === session.id ? session : undefined },
    agents: { turnBoundaryOf: () => ({ openTurnStartSeq: turn, lastStepBoundary: step }) } }
  const accounts = { active: 0, issuer: 'first', async acquireSession(id) {
    assert.equal(id, 's'); this.active++
    return { replayIdentity: this.issuer, release: () => { this.active-- } }
  } }
  const replay = createMediaReplay(ctx, accounts)
  const model = 'gpt-6.3-astra'
  const remember = separate => replay.remember(session, 'audio', upload, ref, 'first', separate)
  const authorize = (patch = {}) => replay.authorize({ sessionId: 's', kind: 'audio', callId: 'listen',
    model, signal: new AbortController().signal, ...patch })
  const take = (patch = {}) => { step.seq = 13; return replay.take(session, { messages: [tool], model, ...patch }, step, turn) }
  const resolve = (grant, identity = 'first') => replay.resolve(session, grant, step, identity)
  return { remember, authorize, take, resolve, block, accounts, session, ctx, receipt, tool, upload, events,
    defer: grant => replay.deferOffload(session, grant, step) }
}

test('one deferred replay requires a new durable image offload in the same step and the original issuer', async () => {
  const f = fixture(); f.remember(); await f.authorize(); f.defer(f.take())
  const retry = f.take()
  assert.equal(await f.resolve(retry), undefined)
  f.events.push({ type: 'image/offload', seq: f.session.seq++ })
  assert.equal(await f.resolve(retry, 'another'), undefined)
  assert.equal(await f.resolve(retry), f.block)
  f.defer(retry)
  assert.equal(f.take(), undefined)
})

test('only an acknowledged upload in this live session can be replayed by the same issuer', async () => {
  const f = fixture()
  assert.equal(await f.authorize(), false)
  f.remember()
  assert.equal(await f.authorize({ sessionId: 'other' }), false)
  assert.equal(await f.authorize({ kind: 'video' }), false)
  assert.equal(await f.authorize({ signal: AbortSignal.abort() }), false)
  f.accounts.issuer = 'changed'
  assert.equal(await f.authorize(), false)
  f.accounts.issuer = 'first'
  assert.equal(await f.authorize(), true)
  assert.equal(await f.authorize(), false)
  assert.equal(f.accounts.active, 0)
  const grant = f.take()
  assert.equal(await f.resolve(grant, 'another'), undefined)
  assert.equal(await f.resolve(grant), f.block)
  assert.equal(f.take(), undefined)
  f.ctx.sessions.get = () => ({ ...f.session })
  assert.equal(await f.authorize(), false)
})

test('only a previously accepted split upload can authorize part 2', async () => {
  const f = fixture(); f.remember()
  assert.equal(await f.authorize({ part: 2 }), false)
  f.remember(true)
  assert.equal(await f.authorize({ part: 3 }), false)
  assert.equal(await f.authorize({ part: 2 }), true)
  assert.equal(f.take().part, 2)
  assert.equal(f.take(), undefined)
})

test('replay fails closed on a changed route, tool result, message identity, or intervening prompt', async () => {
  for (const patch of [{ model: 'gpt-6.3-astra--ctx-500k' }, { messages: [] }]) {
    const f = fixture(); f.remember(); await f.authorize()
    assert.equal(f.take(patch), undefined); assert.equal(f.take(), undefined)
  }
  for (const change of [f => { f.receipt.data.message.isError = true }, f => { f.receipt.data.message.toolCallId = 'another' },
    f => { f.session.surface.nodes = [11] }, f => { f.session.surface.nodes = [4] }, f => { f.upload.data.source.principal = {} },
    f => { f.block.attachment.attachmentId = 'other' }, f => { f.upload.data.id = 'other' },
    f => { f.events.push({ type: 'step/start', seq: 9 }) }, f => { f.session.isOwnSeq = () => false },
    f => { f.events.push({ ...f.upload, seq: 14 }); f.session.seq++ }]) {
    const f = fixture(); f.remember(); await f.authorize(); const grant = f.take()
    change(f)
    assert.equal(await f.resolve(grant), undefined)
  }
})
