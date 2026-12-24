import assert from 'node:assert/strict'
import test from 'node:test'
import { installMedia, mediaProfiles } from '../multi/media.js'
import { createRoutingAdapter, MODEL_IDS, SESSION_PROVIDER } from '../multi/routing.js'

const astra = 'gpt-6.3-astra'
const ref = { name: 'clip.MP4', bytes: 3, attachmentId: 'sha256:' + '0'.repeat(64) }
const file = { type: 'file', attachment: ref }
const handle = { type: 'text', text: '[file reference]' }
const frame = { seconds: 0.25, jpeg: Buffer.from('synthetic') }
const sample = { frames: [frame], duration: 1, audio: Buffer.from('test') }

function fixture({ convert, read, content = [file], mode = 'high', model = astra } = {}) {
  const controller = new AbortController(), log = [], captured = []
  const user = { role: 'user', source: { kind: 'user', rpcId: 'rpc' }, id: 'human', content }
  const options = { provider: SESSION_PROVIDER, sessionId: 's', model, signal: controller.signal, reasoningEffort: mode,
    messages: [user, { role: 'user', source: { kind: 'runtime-context' }, content: [handle] }] }
  const event = { type: 'user/message', data: structuredClone(user), seq: 4, surfaceOp: 'append' }
  const step = { kind: 'start', seq: 3 }
  const session = { id: 's', header: {}, seq: 6, surface: { nodes: [4] }, isOwnSeq: () => true,
    requestHeader: () => ({ config: { provider: SESSION_PROVIDER, model } }),
    readEvents: async (start, end) => { assert.equal(start, 3); assert.equal(end, 6); return [event] } }
  let hook, unload
  const ctx = { agents: { turnBoundaryOf: () => ({ lastStepBoundary: step, openTurnStartSeq: 1 }) },
    sessions: { get: id => id === session.id ? session : undefined }, llm: { fileRequestText: () => handle.text },
    effect(fn) { unload = fn() }, on(name, fn) { assert.equal(name, 'llm/stream'); hook = fn },
    get(name) { assert.equal(name, 'attachments'); return { async *readFileStream(actual, signal) {
      assert.deepEqual(actual, ref); log.push('read')
      if (read) yield* read(signal)
      else { yield Buffer.from('a'); yield Buffer.from('bc') }
    } } },
  }
  const prepareMedia = installMedia(ctx, o => o === options, id => id.split('--ctx-')[0], async (source, kind, signal) => {
    const bytes = Buffer.concat(await Array.fromAsync(source))
    assert.equal(bytes.toString(), 'abc'); assert.equal(kind, 'video'); log.push('convert')
    return convert ? convert(signal) : sample
  })
  const adapter = createRoutingAdapter({ LlmAdapter: class {}, prepareMedia, checkMode: async () => mode === 'persistent' ? 'disabled' : 'high',
    makeAccountAdapter: (store, variant) => ({ prepareCall: async () => ({ async *stream(request) {
      captured.push({ store, variant, request }); log.push('send'); yield { type: 'finish' }
    } }) }),
  }, { acquireSession: async id => { log.push('lease'); return { accountId: id, release: () => log.push('release') } }, credentialStore: id => id })
  const project = original => ({ ...original, messages: original.messages.map(m => ({ ...m,
    content: m.content.map(part => part.type === 'file' ? handle : part) })) })
  const run = (original = options, projected = project(original)) => Array.fromAsync(hook(original, () => adapter.stream(projected)))
  return { run, project, options, user, session, event, step, log, captured, controller, unload, adapter }
}

test('media is scoped to the owning request under its lease, including Persistent and context aliases', async () => {
  const f = fixture({ mode: 'persistent', model: astra + '--ctx-500k' })
  const projected = f.project(f.options), before = structuredClone(projected.messages)
  await f.run(f.options, projected)
  assert.deepEqual(f.log, ['lease', 'read', 'convert', 'send', 'release'])
  const { variant, request, store } = f.captured[0]
  assert.equal(variant.mode, 'persistent'); assert.equal(variant.route.size, 500000)
  assert.equal(variant.attachment.media, sample); assert.equal(store, 's')
  assert.equal(request.messages[0].content[0].text, variant.attachment.marker)
  assert.deepEqual(projected.messages, before)
  await Array.fromAsync(f.adapter.stream(projected))
  assert.equal(f.captured[1].variant.attachment, undefined)
  assert.equal(f.log.filter(e => e === 'read').length, 1)
})

test('no attachment reads for plain text, old turns, helper calls, subagents, other models or principals', async () => {
  for (const change of [
    f => { f.user.content = [handle] }, f => { f.user.source.principal = {} }, f => { delete f.user.source.rpcId },
    f => { f.options.purpose = 'title' }, f => { f.session.header.origin = 'subagent' },
    f => { f.user.content = [{ ...file, attachment: { ...ref, name: 'video.mp4.txt' } }] },
    f => { f.session.readEvents = async () => [] }, f => { f.step.kind = 'end' },
    f => { f.session.isOwnSeq = () => false }, f => { f.session.surface.nodes = [] },
    f => { f.options.messages.push({ ...f.user, id: 'later', content: [handle] }) },
    f => { f.options.messages.push({ role: 'user', source: { kind: 'retry' }, content: [] }) },
    f => { f.options.messages.push({ role: 'assistant', content: [] }) },
  ]) {
    const f = fixture(); change(f); await f.run()
    assert.deepEqual(f.log, ['lease', 'send', 'release'])
  }
  const other = fixture({ model: 'gpt-6.2-sol' }); await other.run()
  assert.ok(!other.log.includes('read'))
  const f = fixture()
  await f.run({ ...f.options })
  await f.run(f.options, { ...f.project(f.options), sessionId: 'different' })
  await f.run(f.options, { ...f.project(f.options), signal: new AbortController().signal })
  const copy = f.project(f.options); copy.messages = structuredClone(copy.messages)
  await f.run(f.options, copy)
  assert.ok(!f.log.includes('read'))
})

test('all other model families retain file handles even for oversized media with no converter', async () => {
  for (const id of [...MODEL_IDS, 'gpt-6.3-astra-preview']) {
    if (id === astra) continue
    for (const model of [id, ...(['gpt-6.2-astra', 'gpt-6-luna'].includes(id) ? [id + '--ctx-500k'] : [])]) {
      const f = fixture({ model, content: [{ ...file, attachment: { ...ref, bytes: 1024 ** 3 } }],
        convert: () => assert.fail('must not launch FFmpeg') })
      await f.run()
      assert.deepEqual(f.log, ['lease', 'send', 'release'])
      assert.deepEqual(f.captured[0].request.messages[0].content, [handle])
      assert.equal(f.captured[0].variant?.attachment, undefined)
    }
  }
})

test('refuse excess, corrupt and substituted files before dispatch; release account even on EOF failure', async () => {
  const many = fixture({ content: [file, file] })
  await assert.rejects(many.run(), { code: 'MEDIA_COUNT' })
  const large = fixture({ content: [{ ...file, attachment: { ...ref, bytes: 512 * 1048576 + 1 } }] })
  await assert.rejects(large.run(), { code: 'MEDIA_TOO_LARGE' })
  const largeAudio = fixture({ content: [{ ...file, attachment: { ...ref, name: 'voice.wav', bytes: 100 * 1048576 + 1 } }] })
  await assert.rejects(largeAudio.run(), { code: 'MEDIA_TOO_LARGE' })
  const forged = fixture(); forged.event.data.content[0].attachment.attachmentId = 'other'
  await assert.rejects(forged.run(), { code: 'MEDIA_UNAVAILABLE' })
  for (const f of [many, large, largeAudio, forged]) assert.deepEqual(f.log, ['lease', 'release'])
  for (const read of [async function* () { yield Buffer.from('abc'); throw Error('private') },
    async function* () { yield Buffer.from('ab') }, async function* () { yield Buffer.from('abcd') }]) {
    const f = fixture({ read })
    await assert.rejects(f.run(), e => e.code === 'MEDIA_UNAVAILABLE' && !e.message.includes('private'))
    assert.deepEqual(f.log, ['lease', 'read', 'release'])
  }
})

test('media cancellation, unload and step changes prevent dispatch and free the lease', async () => {
  for (const cancel of [f => f.controller.abort(), f => f.unload(), f => { f.step.kind = 'end' }]) {
    const f = fixture({ convert: () => { cancel(f); return sample } })
    await assert.rejects(f.run())
    assert.deepEqual(f.log, ['lease', 'read', 'convert', 'release'])
  }
})

test('video reserves count and padded base64 bytes for the native history check without leaking into other requests', () => {
  const profile = Object.freeze({ piProvider: {}, maxRequestImages: 50, maxRequestImageBytes: 20971520 })
  const base = new Map([['openai-codex', profile]])
  const frames = Array(20).fill({ jpeg: Buffer.alloc(7) })
  const scoped = mediaProfiles(base, { media: { frames } }).get('openai-codex')
  assert.equal(scoped.maxRequestImages, 30)
  assert.equal(scoped.maxRequestImageBytes, 20971520 - 240)
  assert.equal(base.get('openai-codex').maxRequestImages, 50)
  assert.equal(mediaProfiles(base, { media: {} }).get('openai-codex').maxRequestImageBytes, 20971520)
})

test('Codex media hook preserves other user messages, input order and upstream hooks; no video_read', async () => {
  const marker = 'random'
  const native = { streamSimple: (_, body, options) => options.onPayload(body) }
  const base = new Map([['openai-codex', { piProvider: native }]])
  const model = { api: 'openai-codex-responses', id: astra, baseUrl: 'https://chatgpt.com/backend-api' }
  const request = (media, content, previous = [], part) => mediaProfiles(base, { marker, media, part }).get('openai-codex').piProvider.streamSimple(model,
    { model: astra, input: [...previous, { role: 'user', content }] }, { onPayload: body => ({ ...body, flag: true }) })
  const text = value => ({ type: 'input_text', text: value })
  const original = [text('before'), text(marker), text('after')]
  const out = await request(sample, original, [{ role: 'user', content: [text('prior')] }])
  assert.equal(out.flag, true); assert.equal(out.tools, undefined)
  assert.deepEqual(out.input[0].content, [text('prior')])
  const parts = out.input[1].content
  assert.deepEqual(parts.map(p => p.type), ['input_text', 'input_text', 'input_audio', 'input_text', 'input_image', 'input_text'])
  assert.equal(parts[2].audio_url, 'data:audio/wav;base64,dGVzdA=='); assert.match(parts[3].text, /0\.250 s/)
  assert.equal(original[1].text, marker); assert.equal(base.get('openai-codex').piProvider, native)
  const silent = await request({ ...sample, audio: undefined }, original)
  assert.ok(!silent.input[0].content.some(p => p.type === 'input_audio'))
  await assert.rejects(request(sample, []), { code: 'MEDIA_UNAVAILABLE' })
  await assert.rejects(request(sample, [...original, text(marker)]), { code: 'MEDIA_UNAVAILABLE' })
  await assert.rejects(request(sample, original, [{ type: 'function_call_output', output: Array(50).fill({ type: 'input_image' }) }]), { code: 'MEDIA_LIMIT' })
  const previous = (type, key, size) => [{ role: 'user', content: [{ type, [key]: 'a'.repeat(size) }] }]
  const long = { ...sample, duration: 1200, audioMime: 'audio/mp4', frames: Array(20).fill(frame) }
  const mixed = await request(long, original, previous('input_image', 'image_url', 20 * 1048576 - 20 * 35))
  assert.match(mixed.input[1].content[2].audio_url, /^data:audio\/mp4;base64,/)
  assert.equal(mixed.input[1].content.filter(p => p.type === 'input_image').length, 20)
  const split = { ...long, frames: [], duration: 1207, continuation: { start: 1200, audio: sample.audio, audioMime: 'audio/wav' } }
  const blocks = (await request(split, original)).input[0].content
  assert.deepEqual(blocks.slice(2, 5).map(p => p.type), ['input_audio', 'input_text', 'input_audio'])
  assert.match(blocks[3].text, /1200\.000 s/)
  assert.match(blocks[4].audio_url, /^data:audio\/wav;base64,/)
  const recording = { ...split, duration: 1497, continuation: { start: 1200, audio: Buffer.from('end'), audioMime: 'audio/mp4' } }
  for (const duration of [1398, 1497, 2400]) {
    const media = { ...recording, duration }
    const first = (await request(media, original)).input[0].content
    const second = (await request(media, original, [], 2)).input[0].content
    assert.deepEqual(first.filter(p => p.type === 'input_audio').map(p => p.audio_url), ['data:audio/mp4;base64,dGVzdA=='])
    assert.deepEqual(second.filter(p => p.type === 'input_audio').map(p => p.audio_url), ['data:audio/mp4;base64,ZW5k'])
    assert.ok(first.some(p => p.text?.includes('listen_audio with part=2')))
    assert.ok(second.some(p => p.text?.includes('from 1200.000 s')))
  }
  await assert.rejects(request(split, original, [], 2), { code: 'MEDIA_UNAVAILABLE' })
  await assert.rejects(request(recording, original, previous('input_audio', 'audio_url', 10)), { code: 'MEDIA_LIMIT' })
  await assert.rejects(request({ ...split, duration: 2401 }, original), { code: 'MEDIA_LIMIT' })
  await assert.rejects(request({ ...split, frames: [frame] }, original), { code: 'MEDIA_LIMIT' })
  await assert.rejects(request(long, original, previous('input_audio', 'audio_url', 50 * 1048576)), { code: 'MEDIA_LIMIT' })
  await assert.rejects(request(long, original, previous('input_image', 'image_url', 20 * 1048576)), { code: 'MEDIA_LIMIT' })
  await assert.rejects(request({ ...long, frames: Array(21).fill(frame) }, original), { code: 'MEDIA_LIMIT' })
})
