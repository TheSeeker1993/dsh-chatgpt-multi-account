// Run with the installed Electron runtime (ELECTRON_RUN_AS_NODE=1).
// Uses only synthetic credentials; never reads the user's credential store.
import assert from 'node:assert/strict'
import { zstdDecompressSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { apply } from '../index.js'
import { checkAccountSelectBridge, checkFetchBridge } from './check-fetch-bridge.mjs'
// Hard fence: even a regression in auth/quota wiring cannot reach real endpoints.
globalThis.WebSocket = undefined
let syntheticMode, wire
globalThis.fetch = async (url, init) => {
  if (!syntheticMode) throw new Error('Synthetic runtime smoke forbids all network calls')
  if (String(url).startsWith('https://chatgpt.com/backend-api/codex/models?')) return Response.json({ models: [
    { slug: 'gpt-6.3-astra', visibility: 'list', context_window: 272000, max_context_window: 872000, multi_agent_reasoning_effort: 'xhigh',
      supported_reasoning_levels: ['high', 'xhigh', 'max', 'ultra', 'persistent'].map(effort => ({ effort })) },
  ] })
  assert.equal(String(url), 'https://chatgpt.com/backend-api/codex/responses')
  assert.equal(wire, undefined)
  wire = JSON.parse(Buffer.from(new Headers(init.headers).get('content-encoding') === 'zstd' ? zstdDecompressSync(init.body) : init.body).toString())
  const item = { type: 'message', id: 'msg_mock', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: 'OK', annotations: [] }] }
  const response = { id: 'response_synthetic', status: 'completed', output: [item], usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 } }
  const events = [
    { type: 'response.output_item.added', output_index: 0, item: { ...item, status: 'in_progress', content: [] } },
    { type: 'response.content_part.added', output_index: 0, content_index: 0, part: { ...item.content[0], text: '' } },
    { type: 'response.output_text.delta', output_index: 0, content_index: 0, delta: 'OK' },
    { type: 'response.output_item.done', output_index: 0, item },
    { type: 'response.completed', response },
  ]
  return new Response(events.map(event => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } })
}
const require = createRequire(join(process.env.DSH_INSTALL_DIR, 'package.json'))
async function runtimeImport(name) {
  if (name.startsWith('@earendil-works/pi-ai')) {
    const root = join(dirname(require.resolve('@deepseek-ai/dsh-llm-pi-ai/package.json')), '../../@earendil-works/pi-ai/dist')
    return import(pathToFileURL(join(root, name === '@earendil-works/pi-ai' ? 'index.js' : 'providers/openai-codex.js')).href)
  }
  return import(pathToFileURL(require.resolve(name)).href)
}
const { markAgentLoopRequest, projectFilesToText, fileHandleText } = await runtimeImport('@deepseek-ai/dsh-llm')
const { Context } = await runtimeImport('@deepseek-ai/cordis')
const { evaluatePluginCompatibility, getDshRuntimeVersion } = await runtimeImport('@deepseek-ai/dsh-app-boot')
const manifest = createRequire(import.meta.url)('../package.json')
const version = getDshRuntimeVersion()
for (const target of [version, '0.2.2-rc.3', '0.3.0-rc.5', '0.4.0-alpha.1', '0.4.0-rc.1', '0.4.0', '0.4.1', '0.5.0-rc.1', '0.5.0']) {
  assert.equal(evaluatePluginCompatibility(manifest, {}, target), undefined, `DSH rejected ${target}`)
}
for (const target of ['0.2.1', '0.5.1', '0.6.0-alpha.1']) {
  assert.ok(evaluatePluginCompatibility(manifest, {}, target)?.requirements['engines.dsh'], `Unexpected admission: ${target}`)
}
console.log(`Manifest ${manifest.version} accepted by DSH ${version}; version boundaries verified.`)
const cordis = new Context()
const routes = new Map(), routeSpecs = new Map(), effects = [], records = new Map(), flows = new Map()
const tables = new Map(), listeners = new Map(), searchProviders = new Map(), injections = []
let adapter, mediaTools
const ctx = {
  loader: { import: runtimeImport },
  logger: { warn() {} },
  effect(fn) { const dispose = fn(); if (typeof dispose === 'function') effects.push(dispose) },
  on(name, fn) { listeners.set(name, fn) },
  provide(name, service) { effects.push(cordis.provide(name, service)) },
  get() { return undefined },
  tools: { include(registry) { mediaTools = registry } },
  agents: { get() { return undefined }, currentInitiator() { return undefined },
    turnBoundaryOf: () => ({ openTurnStartSeq: 0, lastStepBoundary: { kind: 'start', seq: 1 } }) }, sessions: { get() { return undefined } },
  inject(names, callback) {
    if (names.length === 1 && names[0] === 'tools') return callback(this)
    assert.deepEqual(names, ['web', 'settings']); injections.push(callback(this))
  },
  web: { registerSearchProvider(provider) { searchProviders.set(provider.id, provider); return () => searchProviders.delete(provider.id) } },
  settings: { describe() { return [] }, update() { throw new Error('Installation must not change search or fetch settings') } },
  storageDomain: { async open(spec) {
    return { table(name) {
      if (!tables.has(name)) tables.set(name, new Map())
      const map = tables.get(name)
      return { get: key => map.get(key), entries: () => map.entries(),
        async put(key, value) { map.set(key, spec.tables[name].valueSchema.parse(value)) },
        async delete(key) { return map.delete(key) } }
    }, async close() {} }
  } },
  credentials: {
    async describeRecord(key) { return { configured: records.has(key) } },
    async readRecord(key) { return records.get(key) },
    async modifyRecord(key, fn) { const next = await fn(records.get(key)); if (next !== undefined) records.set(key, next); return records.get(key) },
    async deleteRecord(key) { records.delete(key) },
  },
  authorization: {
    registerFlow(flow) { flows.set(flow.key, flow); return () => flows.delete(flow.key) },
    describe(key) { return flows.get(key) ? { label: 'ChatGPT', methods: [{ id: 'oauth' }], inFlight: false } : undefined },
    cancel() {}, begin() { throw new Error('Smoke test must not start real OAuth') },
  },
  connection: { fetch: { register(route) { routeSpecs.set(route.path, route); routes.set(route.path, route.fetch) } } },
  llm: { fileRequestText: ref => fileHandleText(ref, '/synthetic'),
    registerAdapter(ids, value) { assert.deepEqual(ids, ['chatgpt-session']); adapter = value; return () => {} } },
}
await apply(ctx, {})
await Promise.all(injections)
const searchApi = cordis.get('chatgptSlotSearch')
assert.equal(searchApi.version, 1)
assert.deepEqual(searchApi.listSlots(), [])
const target = adapter.imageRequestTarget('chatgpt-session', 'gpt-6.3-astra', { width: 1280, height: 720, bytes: 2000000, mimeType: 'image/png' })
assert.ok(Number.isSafeInteger(target.maxImageBytes) && target.maxImageBytes > 0 && target.maxImageBytes <= 1048576,
  `Invalid native image budget: ${target.maxImageBytes}`)
assert.deepEqual([...searchProviders.keys()], ['chatgpt-session-search', 'model-aware-search'])
await assert.rejects(searchProviders.get('model-aware-search').search({ query: 'synthetic' }), { code: 'SEARCH_INITIATOR_REQUIRED' })
assert.equal(routes.size, 6)
assert.equal(routeSpecs.has('/api/chatgpt-model-probe'), false)
await checkFetchBridge(routeSpecs.get('/api/chatgpt-catalog-report'))
assert.deepEqual((await routes.get('/api/chatgpt-catalog-report')(new Request('http://dsh.internal/api/chatgpt-catalog-report?accountId=not-configured'))).headers.get('cache-control'), 'no-store')
const models = await adapter.listModels('chatgpt-session')
assert.equal(models.filter(model => model.id !== 'gpt-5.5' && !model.id.includes('--ctx-')).length, 11)
assert.equal(models.filter(model => model.id.includes('--ctx-')).length, 22)
for (const { id } of models.filter(m => m.id !== 'gpt-5.5')) {
  const [base, suffix] = id.split('--ctx-')
  const expected = suffix ? Number.parseInt(suffix) * 1000 : ['gpt-6.2-sol', 'gpt-6.1-sol', 'gpt-6.1-terra'].includes(base) ? 500000 : 272000
  const info = await adapter.resolveModel('chatgpt-session', id)
  assert.equal(info.id, id)
  assert.equal(info.context.contextWindow, expected)
  assert.deepEqual((await adapter.prepareCall('chatgpt-session', id)).model, info)
}
for (const id of ['gpt-6.3-astra', 'gpt-6.2-sol', 'gpt-6.2-astra', 'gpt-6.1-terra']) {
  const listed = models.find(model => model.id === id)
  assert.ok(listed)
  const candidate = await adapter.prepareCall('chatgpt-session', id)
  assert.deepEqual(candidate.model.reasoning.efforts.map(e => e.id), ['low', 'medium', 'high', 'xhigh', 'max', 'ultra', ...(id === 'gpt-6.3-astra' ? ['persistent'] : [])])
  assert.deepEqual(candidate.model.reasoning.efforts, (await adapter.resolveModel('chatgpt-session', id)).reasoning.efforts)
  assert.equal(candidate.model.id, id)
  assert.equal(candidate.model.provider, 'chatgpt-session')
}
const prepared = await adapter.prepareCall('chatgpt-session', 'gpt-6.1-sol')
assert.equal(prepared.model.provider, 'chatgpt-session')
async function call(path, body) {
  const req = new Request(`http://localhost${path}`, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://localhost' }, body: JSON.stringify(body) })
  const response = await routes.get(path.split('?')[0])(req)
  return { status: response.status, data: await response.json() }
}
const created = await call('/api/chatgpt-accounts', { action: 'create', label: 'Synthetic test' })
assert.equal(created.status, 200)
const id = created.data.createdAccountId
assert.ok(id)
const auth = await call(`/api/chatgpt-auth?accountId=${id}`)
assert.equal(auth.data.status, 'signed-out')
assert.equal(flows.size, 1)
const refused = await call('/api/chatgpt-accounts', { action: 'select', accountId: id, sessionId: 'synthetic-session' })
assert.equal(refused.data.error, 'ACCOUNT_SIGNED_OUT')
records.set(`dsh-gpt-link/account-${id}`, { kind: 'grant', payload: { type: 'oauth', access: 'synthetic', accountId: 'synthetic', expires: 1 } })
await checkAccountSelectBridge(routeSpecs.get('/api/chatgpt-accounts'), 'synthetic-session', id)
assert.equal((await call('/api/chatgpt-accounts?sessionId=synthetic-session')).data.sessionAccountId, id)
assert.equal((await call(`/api/chatgpt-quota?accountId=${id}`)).data.message, 'quota-reauth-required')
assert.equal((await call(`/api/chatgpt-resets?accountId=${id}`)).data.error, 'RESET_TOKEN_EXPIRED')
const defaults = (await call('/api/chatgpt-defaults')).data
assert.equal(defaults.enabled, true)
assert.equal(defaults.accountId, id)
assert.equal(defaults.model, 'gpt-6.2-sol')
assert.equal(defaults.reasoningEffort, 'medium')
let selection
await listeners.get('agent/created')({ source: 'startup', agent: {
  session: { id: 'synthetic-new-chat', firstLiveSeq: 0, header: { isSeeded: false } },
  model: { select(value) { selection = value } },
} })
assert.deepEqual(selection, { provider: 'chatgpt-session', model: 'gpt-6.2-sol', reasoningEffort: 'medium' })
assert.equal((await call('/api/chatgpt-accounts?sessionId=synthetic-new-chat')).data.sessionAccountId, id)
selection = undefined
await listeners.get('agent/created')({ source: 'resume', agent: {
  session: { id: 'synthetic-old-chat', firstLiveSeq: 0, header: { isSeeded: false } },
  model: { select(value) { selection = value } },
} })
assert.equal(selection, undefined)
const payload = Buffer.from(JSON.stringify({ 'https://api.openai.com/auth': { chatgpt_account_id: 'synthetic' } })).toString('base64url')
records.set(`dsh-gpt-link/account-${id}`, { kind: 'grant', payload: { type: 'oauth', access: `e30.${payload}.fake`, refresh: 'fake', accountId: 'synthetic', expires: Date.now() + 3600000 } })
await listeners.get('credentials/record-updated')(`dsh-gpt-link/account-${id}`)
const [slot] = searchApi.listSlots()
assert.equal(slot.account, `chatgpt:${id}`); assert.equal(slot.ready, true)
const slotLabel = createHash('sha256').update(JSON.stringify([slot.account,slot.generation])).digest('hex').slice(0,8)
const snapshot = (await call('/api/chatgpt-accounts')).data
assert.equal(snapshot.accounts[0].searchSlotLabel, slotLabel)
assert.ok(!JSON.stringify(snapshot).includes(slot.generation))
// Real DSH offload listener and projection, synthetic history and mocked transport.
{
  const { apply } = await runtimeImport('@deepseek-ai/dsh-compaction-image-offload')
  let projection, recover, reads = 0, finish = false
  apply({ sessions: { registerMessageProjection(p) { projection = p } }, on(name, fn) {
    if (name !== 'agent/request-finish' && name !== 'agent/request-error') return
    assert.equal(recover, undefined, 'Multiple offload handlers could resend one request twice')
    recover = fn
    finish = name === 'agent/request-finish'
  } })
  assert.equal(typeof recover, 'function', 'DSH has no known image offload listener')
  const data = Buffer.alloc(44514)
  const events = Array.from({ length: 53 }, (_, seq) => ({ seq, type: 'user/message', data: {
    id: `u${seq}`, role: 'user', content: [{ type: 'image', attachment: { attachmentId: `frame${seq}`, width: 256, height: 256, bytes: data.length, mediaType: 'image/png' } }],
  } }))
  const nodes = events.map(e => e.seq), messages = new Map(events.map(e => [e.seq, e.data]))
  const session = { surface: { nodes }, eventAt: i => events[i], deriveEventMessage: e => messages.get(e.seq),
    append(type, data) {
      assert.equal(type, 'image/offload')
      for (const [seq, value] of projection.project({ type, data }, { events, nodes, messages, baseSeq: 0 })) messages.set(seq, value)
    } }
  const get = ctx.get
  ctx.get = name => name === 'attachments' ? { imageHostPath() {}, async readImageRequest(ref) { reads++; return { ...ref, data } } } : undefined
  const signal = new AbortController().signal
  const send = () => Array.fromAsync(adapter.stream({ provider: 'chatgpt-session', model: 'gpt-6.2-sol', sessionId: 'synthetic-session', signal,
    messages: [...messages.values(), { role: 'user', content: [{ type: 'text', text: 'continue' }] }] }))
  let failure
  await assert.rejects(send(), e => { failure = e.failure; return failure?.code === 'IMAGE_OFFLOAD_REQUIRED' && failure.offloadImages === 10 })
  assert.equal(reads, 0)
  const attempt = { agent: { session }, signal, config: { provider: 'chatgpt-session', model: 'gpt-6.2-sol' } }
  if (finish) {
    for (const reason of [{ kind: 'stop' }, { kind: 'error', failure: { code: 'RATE_LIMIT' } }]) {
      assert.equal(await recover({ ...attempt, reason }, () => 'pass'), 'pass')
    }
  }
  const error = finish ? { reason: { kind: 'error', failure } } : { failure, provider: attempt.config.provider }
  assert.deepEqual(await recover({ ...attempt, ...error }, () => assert.fail('offload skipped')), { kind: 'retry' })
  syntheticMode = 'image-test'; wire = undefined
  await send()
  assert.equal(reads, 43)
  assert.equal(wire.input.flatMap(item => item.content ?? []).filter(p => p.type === 'input_image').length, 43)
  assert.equal(messages.get(9).content[0].offloaded, true)
  assert.notEqual(messages.get(10).content[0].offloaded, true)
  // 43 retained occurrences fit by count, but only 40 fit at 512 KiB base64 each.
  const large = Buffer.alloc(384 * 1024)
  ctx.get = name => name === 'attachments' ? { imageHostPath() {}, async readImageRequest(ref) { return { ...ref, bytes: large.length, data: large } } } : undefined
  wire = undefined
  await assert.rejects(send(), e => e.failure?.code === 'IMAGE_OFFLOAD_REQUIRED' && e.failure.offloadImages === 3)
  assert.equal(wire, undefined)
  ctx.get = get; syntheticMode = wire = undefined
}
// DSH 0.4 auxiliary slots may follow the primary model. The purpose alone
// must never select a grant, even when a default account exists.
for (const purpose of ['session-title', 'timeline-report']) {
  const request = { provider: 'chatgpt-session', model: 'gpt-6.2-sol', purpose, reasoningEffort: 'low',
    messages: [{ role: 'user', content: [{ type: 'text', text: 'Synthetic task' }] }] }
  const call = await adapter.prepareCall(request.provider, request.model)
  for (const sessionId of [undefined, 'synthetic-unbound']) {
    await assert.rejects(Array.fromAsync(call.stream({ ...request, sessionId })), { code: 'SESSION_ACCOUNT_REQUIRED' })
    assert.equal(wire, undefined)
  }
  syntheticMode = purpose
  const result = await Array.fromAsync(call.stream({ ...request, sessionId: 'synthetic-session' }))
  assert.ok(result.some(chunk => chunk.type === 'finish'))
  assert.equal(wire.model, request.model)
  syntheticMode = wire = undefined
}
for (const [mode, effort, suffix = ''] of [['persistent', 'disabled'], ['ultra', 'xhigh'], ['persistent', 'disabled', '--ctx-872k'], ['ultra', 'xhigh', '--ctx-500k'], ['high', 'high', '--ctx-872k']]) {
  syntheticMode = mode
  wire = undefined
  const model = 'gpt-6.3-astra' + suffix
  const call = await adapter.prepareCall('chatgpt-session', model)
  const chunks = await Array.fromAsync(call.stream({ provider: 'chatgpt-session', model, sessionId: 'synthetic-session', reasoningEffort: mode,
    messages: [{ role: 'user', id: 'test-turn', content: [{ type: 'text', text: 'Test' }] }] }))
  assert.equal(wire.reasoning.effort, effort)
  assert.equal(wire.model, 'gpt-6.3-astra')
  assert.equal(wire.context_window, undefined)
  assert.ok(chunks.some(chunk => chunk.type === 'finish'))
  syntheticMode = undefined
}
if (process.env.DSH_MEDIA_SMOKE === '1') {
  for (const [ext, mode, suffix, split] of [['ogg', 'high', ''], ['mp4', 'persistent', '--ctx-500k'], ['mp4', 'ultra', ''], ['wav', 'low', '', 1207], ['ogg', 'low', '', 1497]]) {
    const video = ext === 'mp4'
    const separate = split === 1497
    const sample = spawnSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', split ? `anullsrc=r=8000:cl=mono:d=${split}` : 'sine=frequency=725:duration=1',
      ...(video ? ['-f', 'lavfi', '-i', 'color=blue:s=160x96:r=10:d=1', '-movflags', 'frag_keyframe+empty_moov'] : []),
      '-f', ext, 'pipe:1'], { timeout: 10000, maxBuffer: 21 * 1024 * 1024, windowsHide: true })
    assert.equal(sample.status, 0)
    const bytes = sample.stdout
    // FFmpeg cannot seek on stdout and leaves the two RIFF lengths at UINT32_MAX.
    if (ext === 'wav') {
      bytes.writeUInt32LE(bytes.length - 8, 4)
      const data = bytes.indexOf('data')
      assert.ok(data > 0)
      bytes.writeUInt32LE(bytes.length - data - 8, data + 4)
    }
    const ref = { name: `synthetic.${ext}`, bytes: bytes.length, attachmentId: 'sha256:' + createHash('sha256').update(bytes).digest('hex') }
    const user = { role: 'user', id: 'human', source: { kind: 'user', rpcId: 'owner' },
      content: [{ type: 'text', text: 'Describe' }, { type: 'file', attachment: ref }] }
    const model = 'gpt-6.3-astra' + suffix, provider = 'chatgpt-session', sessionId = 'synthetic-session'
    const session = { id: sessionId, header: {}, requestHeader: () => ({ config: { provider, model } }),
      seq: 4, surface: { nodes: [2, 3] }, isOwnSeq: () => true,
      readEvents: async () => [{ type: 'user/message', data: user, surfaceOp: 'append', seq: 2 }] }
    ctx.sessions.get = key => key === sessionId ? session : undefined
    ctx.get = name => name === 'attachments' ? { async *readFileStream(file) { assert.deepEqual(file, ref); yield bytes } } : undefined
    const messages = [user, { role: 'user', id: 'context', source: { kind: 'runtime-context' }, content: [{ type: 'text', text: 'Runtime reminder' }] }]
    const options = markAgentLoopRequest(Object.freeze({ provider, model, sessionId, reasoningEffort: mode,
      messages, signal: new AbortController().signal }))
    const projected = projectFilesToText(messages, () => '/synthetic')
    syntheticMode = mode; wire = undefined
    const chunks = await Array.fromAsync(listeners.get('llm/stream')(options, () => adapter.stream({ ...options, messages: projected })))
    const finish = chunks.find(c => c.type === 'finish')
    assert.equal(finish?.reason.kind, 'stop', `${mode}: ${finish?.reason.failure?.message?.slice(0, 180)}`)
    assert.equal(wire.model, 'gpt-6.3-astra')
    assert.equal(wire.reasoning.effort, { low: 'low', high: 'high', persistent: 'disabled', ultra: 'xhigh' }[mode])
    const content = wire.input.find(i => i.role === 'user' && i.content.some(c => c.text === 'Describe')).content
    const audio = content.filter(c => c.type === 'input_audio')
    assert.equal(audio.length, split && !separate ? 2 : 1)
    if (split) {
      assert.match(audio[0].audio_url, /^data:audio\/mp4;base64,/)
      assert.ok(content.some(p => p.text?.includes('1200.000 s')))
    }
    if (!separate) assert.match(audio.at(-1).audio_url, /^data:audio\/wav;base64,UklGR/)
    assert.ok(content.some(c => c.type === 'input_image' && c.image_url.startsWith('data:image/jpeg;base64,')) === video)
    assert.ok(!JSON.stringify(wire).includes('dsh-media:'))
    assert.ok(!JSON.stringify(chunks).includes('base64,'))
    assert.equal(user.content[1].type, 'file')
    assert.ok(!content.some(p => p.text === ctx.llm.fileRequestText(ref)))
    assert.ok(content.some(p => p.text?.includes('Analyze the following media directly')))
    if (mode === 'high' || mode === 'ultra' || separate) {
      const saved = { ...ctx.agents }
      const agent = { id: sessionId, status: 'running', session, model: { current: () => ({ provider, model }) } }
      const name = video ? 'view_video' : 'listen_audio', callId = 'call_synthetic'
      const step = { kind: 'start', seq: 6 }
      Object.assign(ctx.agents, { get: () => agent, currentInitiator: () => agent,
        turnBoundaryOf: () => ({ openTurnStartSeq: 5, lastStepBoundary: step }) })
      const definition = mediaTools.get(name, agent)
      const again = { ...user, id: 'followup', source: { kind: 'user', rpcId: 'owner2' }, content: [{ type: 'text', text: 'Review again' }] }
      const events = [
        { type: 'user/message', data: user, surfaceOp: 'append', seq: 2 },
        { type: 'step/start', seq: 6 }, { type: 'user/message', data: again, surfaceOp: 'append', seq: 7 },
      ]
      session.seq = 10; session.surface.nodes.push(7)
      session.readEvents = async (start, end) => events.filter(e => e.seq >= start && e.seq < end)
      const args = separate ? { part: 2 } : {}
      const value = await definition.execute(args, { agent, callId, rootCallId: callId, name, definition,
        signal: options.signal, toolStep: { agent, declares: d => d === definition } })
      const receipt = { role: 'tool', id: 'receipt', toolCallId: callId, source: { kind: 'tool', callId }, content: definition.output.render({}, value) }
      events.push({ type: 'tool/result', data: { message: receipt }, surfaceOp: 'append', seq: 10 }, { type: 'step/start', seq: 12 })
      session.seq = 13; session.surface.nodes.push(10); step.seq = 12
      const toolCall = { role: 'assistant', id: 'assistant-call', source: { kind: 'model', provider, model },
        content: [{ type: 'tool-call', name, id: callId, arguments: JSON.stringify(args) }] }
      const follow = markAgentLoopRequest(Object.freeze({ ...options, messages: [...messages, again, toolCall, receipt] }))
      const next = () => adapter.stream({ ...follow, messages: projectFilesToText(follow.messages, () => '/synthetic') })
      wire = undefined
      const replay = await Array.fromAsync(listeners.get('llm/stream')(follow, next))
      assert.equal(replay.find(c => c.type === 'finish')?.reason.kind, 'stop')
      const last = wire.input.findLast(i => i.role === 'user')
      assert.ok(last.content.some(p => p.text?.startsWith('Requested replay.')))
      const clips = wire.input.flatMap(i => Array.isArray(i.content) ? i.content.filter(p => p.type === 'input_audio') : [])
      assert.equal(clips.length, 1)
      if (separate) {
        assert.ok(last.content.some(p => p.text?.includes('Part 2 of 2 ONLY, from 1200.000 s to 1497.000 s')))
        assert.ok(clips[0].audio_url !== audio[0].audio_url)
      } else assert.equal(clips[0].audio_url, audio[0].audio_url)
      assert.equal(last.content.some(p => p.type === 'input_image'), video)
      assert.ok(!JSON.stringify(receipt).includes('base64,'))
      wire = undefined
      await Array.fromAsync(listeners.get('llm/stream')(follow, next))
      assert.ok(!JSON.stringify(wire).includes('base64,'), 'one tool result must not replay twice')
      Object.assign(ctx.agents, saved)
    }
    // Same attachment and session after a model switch. The standard DSH handle
    // must survive intact and no cached sound or sampled frames may follow it.
    if (mode === 'high' || mode === 'ultra') {
      let reads = 0
      ctx.get = name => name === 'attachments' ? { async *readFileStream() { reads++; throw Error('unexpected read') } } : undefined
      for (const other of ['gpt-6.2-astra', 'gpt-6.2-sol', 'gpt-6-luna']) {
        wire = undefined
        session.requestHeader = () => ({ config: { provider, model: other } })
        const switched = markAgentLoopRequest(Object.freeze({ ...options, model: other, reasoningEffort: 'high' }))
        const result = await Array.fromAsync(listeners.get('llm/stream')(switched, () => adapter.stream({ ...switched, messages: projected })))
        assert.equal(result.find(c => c.type === 'finish')?.reason.kind, 'stop')
        assert.equal(wire.model, other)
        const parts = wire.input.filter(i => i.role === 'user').flatMap(i => i.content)
        assert.ok(parts.some(p => p.text === ctx.llm.fileRequestText(ref)))
        assert.ok(parts.every(p => p.type === 'input_text'))
        assert.equal(reads, 0)
      }
    }
    syntheticMode = undefined
  }
  console.log('Media smoke passed: real DSH file projection, FFmpeg and Codex codec; no network.')
}
assert.equal((await call('/api/chatgpt-accounts', { action: 'remove', accountId: id })).status, 200)
assert.equal(records.size, 0)
for (const dispose of effects.reverse()) await dispose()
assert.equal(cordis.get('chatgptSlotSearch'), undefined)
console.log('Installed-runtime smoke passed: real adapter/catalog/schema APIs, synthetic account CRUD/binding/auth status/quota, no OAuth or inference network calls.')
