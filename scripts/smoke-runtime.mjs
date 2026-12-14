// Run with the installed Electron runtime (ELECTRON_RUN_AS_NODE=1).
// Uses only synthetic credentials; never reads the user's credential store.
import assert from 'node:assert/strict'
import { zstdDecompressSync } from 'node:zlib'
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
  const response = { id: 'response_synthetic', status: 'completed', output: [], usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 } }
  return new Response(`event: response.completed\ndata: ${JSON.stringify({ type: 'response.completed', response })}\n\n`, { headers: { 'content-type': 'text/event-stream' } })
}
const require = createRequire(join(process.env.DSH_INSTALL_DIR, 'package.json'))
async function runtimeImport(name) {
  if (name.startsWith('@earendil-works/pi-ai')) {
    const root = join(dirname(require.resolve('@deepseek-ai/dsh-llm-pi-ai/package.json')), '../../@earendil-works/pi-ai/dist')
    return import(pathToFileURL(join(root, name === '@earendil-works/pi-ai' ? 'index.js' : 'providers/openai-codex.js')).href)
  }
  return import(pathToFileURL(require.resolve(name)).href)
}
const routes = new Map(), routeSpecs = new Map(), effects = [], records = new Map(), flows = new Map()
const tables = new Map(), listeners = new Map(), searchProviders = new Map(), injections = []
let adapter
const ctx = {
  loader: { import: runtimeImport },
  logger: { warn() {} },
  effect(fn) { const dispose = fn(); if (typeof dispose === 'function') effects.push(dispose) },
  on(name, fn) { listeners.set(name, fn) },
  get() { return undefined },
  agents: { get() { return undefined }, currentInitiator() { return undefined } }, sessions: { get() { return undefined } },
  inject(names, callback) { assert.deepEqual(names, ['web', 'settings']); injections.push(callback(this)) },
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
  llm: { registerAdapter(ids, value) { assert.deepEqual(ids, ['chatgpt-session']); adapter = value; return () => {} } },
}
await apply(ctx, {})
await Promise.all(injections)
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
assert.equal((await call('/api/chatgpt-accounts', { action: 'remove', accountId: id })).status, 200)
assert.equal(records.size, 0)
for (const dispose of effects.reverse()) await dispose()
console.log('Installed-runtime smoke passed: real adapter/catalog/schema APIs, synthetic account CRUD/binding/auth status/quota, no OAuth or inference network calls.')
