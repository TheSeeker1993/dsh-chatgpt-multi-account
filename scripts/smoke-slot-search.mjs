// ELECTRON_RUN_AS_NODE=1; pass the path to Gateway search.js and optional expected version.
// Only its pure contract module is imported; no Host, sockets or profile data.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { zstdDecompressSync } from 'node:zlib'
import { Accounts } from '../multi/accounts.js'
import { createChatGPTSearchProvider } from '../search/provider.js'
import { installSlotSearch } from '../search/slots.js'

assert.ok(process.argv[2], 'Pass the path to Gateway search.js')
const require = createRequire(join(process.env.DSH_INSTALL_DIR, 'package.json'))
const gatewayPath = resolve(process.argv[2])
const gatewayVersion = process.argv[3] ?? '1.9.0'
assert.equal(require(join(gatewayPath, '..', 'package.json')).version, gatewayVersion)
let unexpected = 0
globalThis.WebSocket = undefined
globalThis.fetch = async () => { unexpected++; throw Error('External requests forbidden') }
const { gatewaySearch } = await import(pathToFileURL(gatewayPath).href)
const runtimeImport = name => import(pathToFileURL(require.resolve(name)).href)
const { Context } = await runtimeImport('@deepseek-ai/cordis')
const { WebError } = await runtimeImport('@deepseek-ai/dsh-web')
const pi = join(process.env.DSH_INSTALL_DIR, '../../@earendil-works/pi-ai/dist')
const { createModels } = await import(pathToFileURL(join(pi, 'index.js')).href)
const { openaiCodexProvider } = await import(pathToFileURL(join(pi, 'providers/openai-codex.js')).href)
const ctx = new Context(), records = new Map(), versions = new Map(), rows = new Map(), posts = []
const grant = accountId => {
  const claims = { 'https://api.openai.com/auth': { chatgpt_account_id: accountId } }
  return { kind: 'grant', payload: { type: 'oauth', accountId, refresh: 'synthetic', expires: Date.now() + 3600000,
    access: `e30.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.synthetic` } }
}
const accounts = new Accounts({ domain: { table: name => name === 'accounts' ? rows : new Map() },
  credentials: { readRecord: async key => structuredClone(records.get(key)) } })
for (const id of ['a','b']) { rows.set(id, { label: 'Synthetic' }); records.set(accounts.key(id), grant('issuer-' + id)) }
const disposers = []
const host = {
  loader: { import: runtimeImport },
  storageDomain: { async open(spec) {
    assert.equal(spec.name, 'chatgpt_search_slots')
    return { table: name => ({ get: id => versions.get(id), delete: async id => versions.delete(id),
      put: async (id, value) => versions.set(id, spec.tables[name].valueSchema.parse(value)) }), close: async () => {} }
  } },
  effect: start => disposers.push(start()), provide: (k, v) => disposers.push(ctx.provide(k, v)),
  on: (k, cb) => disposers.push(ctx.on(k, cb)),
  agents: { currentInitiator: () => assert.fail('Unexpected agent lookup') },
  web: { search: () => { unexpected++; throw Error('Global web dispatch forbidden') } },
}
let confirmed = true
const hosted = createChatGPTSearchProvider(host, accounts, { createModels, openaiCodexProvider, WebError, async fetch(url, init) {
  assert.equal(String(url), 'https://chatgpt.com/backend-api/codex/responses')
  const headers = new Headers(init.headers), issuer = headers.get('chatgpt-account-id')
  const body = JSON.parse(Buffer.from(headers.get('content-encoding') === 'zstd' ? zstdDecompressSync(init.body) : init.body).toString())
  assert.equal(body.model, 'gpt-6.1-sol'); assert.equal(body.store, false)
  assert.deepEqual(body.tool_choice, { type: 'web_search' }); assert.equal(body.tools.length, 1)
  assert.equal(body.tools[0].external_web_access, true)
  assert.deepEqual(body.include, ['web_search_call.action.sources'])
  assert.equal(body.previous_response_id, undefined)
  const query = body.input.find(row => row.role === 'user').content[0].text
  posts.push([issuer, query])
  const item = { type: 'message', id: 'msg_mock', role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: 'Not a source', annotations: [] }] }
  const search = { type: 'web_search_call', id: 'ws_mock', status: 'completed', action: { type: 'search', sources: [{ url: `https://${issuer}.example/` }] } }
  const events = [
    { type: 'response.output_item.added', output_index: 0, item: { ...item, status: 'in_progress', content: [] } },
    { type: 'response.output_text.delta', output_index: 0, content_index: 0, delta: 'Not a source' },
    { type: 'response.output_item.done', output_index: 0, item },
    { type: 'response.completed', response: { id: 'resp_mock', status: 'completed', output: confirmed ? [item, search] : [item], usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 } } },
  ]
  return new Response(events.map(event => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join(''), { headers: { 'content-type': 'text/event-stream' } })
} })
await installSlotSearch(host, accounts, hosted)
const settings = { searchEnabled: true, searchSlots: [] }
const gateway = gatewaySearch(ctx, settings)
const slots = gateway.describe().slots
assert.equal(slots.length, 2)
const request = i => ({ account: `chatgpt:${['a','b'][i]}`, binding: slots[i].binding, query: `neutral-${i}`, maxResults: 3, budgetMs: 2000 })
const run = i => gateway.search(request(i), new AbortController().signal)
await assert.rejects(run(0), { code: 'REVOKED' }); assert.equal(posts.length, 0)
settings.searchSlots = slots.map(s => s.binding)
for (const [i, id] of ['a','b'].entries()) {
  assert.equal(accounts.searchSlotLabels().get(id), slots[i].binding.slice(0,8))
  assert.deepEqual(gateway.capability(`chatgpt:${id}`), { binding: slots[i].binding })
}
const results = await Promise.all([run(0),run(1)])
assert.deepEqual(posts.sort(), [['issuer-a','neutral-0'],['issuer-b','neutral-1']])
for (const [i, id] of ['a','b'].entries()) assert.deepEqual(results[i], { completed: true, sources: [{ url: `https://issuer-${id}.example/` }], truncated: false })
confirmed = false
await assert.rejects(run(0), { code: 'UNCONFIRMED' })
records.set(accounts.key('a'), grant('replacement'))
ctx.emit('credentials/record-updated', accounts.key('a'))
await new Promise(resolve => setImmediate(resolve))
assert.notEqual(gateway.describe().slots[0].binding, slots[0].binding)
await assert.rejects(run(0), { code: 'REVOKED' })
assert.equal(posts.length, 3); assert.equal(unexpected, 0)
assert.ok([...accounts.activeAccounts.values()].every(n => n === 0)); assert.equal(accounts.activeSessions.size, 0)
hosted.dispose()
for (const dispose of disposers.reverse()) await dispose()
assert.equal(gateway.describe().supported, false)
console.log(`Gateway ${gatewayVersion} + Cordis + pi-ai: two isolated slots, SSE proof, permission revocation and cleanup passed; no live network.`)
