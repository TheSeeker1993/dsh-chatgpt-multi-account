// Installed Electron only, synthetic OAuth and SSE. Never open a socket.
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { zstdDecompressSync } from 'node:zlib'
import { commonProfiles } from '../multi/routing.js'
import { modeProfiles } from '../multi/codex-modes.js'

globalThis.fetch = async () => { throw Error('Unexpected network request') }
globalThis.WebSocket = undefined
const pi = name => import(pathToFileURL(join(process.env.DSH_INSTALL_DIR, '../../@earendil-works/pi-ai/dist', name + '.js')).href)
const { createModels } = await pi('index')
const { openaiCodexProvider } = await pi('providers/openai-codex')
const base = commonProfiles(openaiCodexProvider(), () => ({}))
const payload = Buffer.from(JSON.stringify({ 'https://api.openai.com/auth': { chatgpt_account_id: 'synthetic' } })).toString('base64url')
const credentials = { read: async () => ({ type: 'oauth', access: `e30.${payload}.fake`, refresh: 'fake', expires: Date.now() + 3600000, accountId: 'synthetic' }) }
const messages = [{ role: 'user', content: 'Test', timestamp: Date.now() }]
const tools = [{ name: 'synthetic_echo', description: 'Synthetic noop', parameters: { type: 'object', properties: {} } }]
for (const [mode, effort, id = 'gpt-6.3-astra'] of [[null, 'high'], ['ultra', 'xhigh'], ['persistent', 'disabled'], [null, 'high'], ['ultra', 'max', 'gpt-6.2-sol']]) {
  const profiles = mode ? modeProfiles(base, mode, effort, Date.now() + 60000, id) : base
  const models = createModels({ credentials, authContext: { env: async () => undefined, fileExists: async () => false } })
  models.setProvider(profiles.get('openai-codex').piProvider)
  const model = models.getModel('openai-codex', id)
  let wire, done
  const events = models.streamSimple(model, { messages, tools, systemPrompt: 'Original prompt' }, {
    transport: 'sse', reasoning: 'high', timeoutMs: 5000, maxRetries: 0,
    fetch: async (_url, init) => {
      assert.equal(wire, undefined)
      const compressed = new Headers(init.headers).get('content-encoding') === 'zstd'
      wire = JSON.parse(Buffer.from(compressed ? zstdDecompressSync(init.body) : init.body).toString())
      const response = { id: 'response_synthetic', status: 'completed', output: [], usage: { input_tokens: 1, output_tokens: 1, total_tokens: 2 } }
      return new Response(`event: response.completed\ndata: ${JSON.stringify({ type: 'response.completed', response })}\n\n`, { headers: { 'content-type': 'text/event-stream' } })
    },
  })
  for await (const event of events) {
    assert.notEqual(event.type, 'error', event.error?.errorMessage)
    if (event.type === 'done') done = event.message
  }
  assert.ok(done)
  assert.equal(wire.model, id)
  assert.equal(wire.reasoning.effort, effort)
  assert.equal(wire.input.some(item => item.type === 'configuration_update'), false)
  assert.equal(wire.background, undefined)
  assert.equal(wire.store, false)
  assert.equal(wire.stream, true)
  const declared = [...(wire.tools ?? []), ...wire.input.flatMap(item => item.tools ?? [])]
  assert.ok(declared.some(tool => tool.name === 'synthetic_echo'))
  assert.ok(!declared.some(tool => tool.type === 'clock'))
  const instructions = wire.input.filter(item => ['developer', 'system'].includes(item.role)).map(item => item.content).join('\n')
  assert.match(instructions, /Original prompt/)
  assert.equal(instructions.includes('Persistent work'), mode === 'persistent')
  assert.equal(instructions.includes('delegating independent parts'), mode === 'ultra')
  if (mode) assert.equal(done.providerThinkingLevel, undefined)
  messages.push(done, { role: 'user', content: 'Next', timestamp: Date.now() })
}
console.log('Installed Codex modes: Astra high → ultra → persistent → restored high → Sol ultra, synthetic SSE, zero network.')
