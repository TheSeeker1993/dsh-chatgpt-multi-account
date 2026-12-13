import assert from 'node:assert/strict'
import { test } from 'node:test'
import { modeProfiles } from '../multi/codex-modes.js'

const provider = 'openai-codex'
const model = Object.freeze({ id: 'gpt-6.3-astra', compat: Object.freeze({ supportsMidConvoEffort: true }) })
const native = { streamSimple: (model, context, options) => ({ model, context, options }) }
const profile = Object.freeze({ piProvider: native, streamIdleTimeoutMs: 120000 })
const profiles = new Map([[provider, profile], ['other', {}]])
const deadline = Date.now() + 3600000
const user = Object.freeze({ role: 'user', content: 'Test' })
const messages = Object.freeze([user])

test('Astra mode snapshots isolate concurrent overrides and preserve the original request', async () => {
  const history = Object.freeze([{ type: 'configuration_update', reasoning: { effort: 'low' } }, user])
  const body = Object.freeze({ input: history, reasoning: Object.freeze({ effort: 'max', summary: 'auto' }), tools: [] })
  const options = Object.freeze({ transport: 'auto', signal: new AbortController().signal,
    onPayload: async payload => ({ ...payload, store: false }) })
  await Promise.all(['disabled', 'low', 'medium', 'high', 'xhigh', 'max'].map(async effort => {
    const persistent = effort === 'disabled'
    const snapshot = modeProfiles(profiles, persistent ? 'persistent' : 'ultra', effort, deadline)
    assert.equal(snapshot.get('other'), profiles.get('other'))
    assert.equal(snapshot.get(provider).streamIdleTimeoutMs, persistent ? 86400000 : 120000)
    const stream = snapshot.get(provider).piProvider.streamSimple(model, { messages }, options)
    assert.equal(stream.options.transport, 'sse')
    assert.equal(stream.options.signal, options.signal)
    assert.equal(stream.model.compat.supportsMidConvoEffort, false)
    assert.equal(stream.context.messages[0].role, 'system')
    assert.equal(stream.context.messages[1], user)
    const text = stream.context.messages[0].content
    if (persistent) {
      assert.doesNotMatch(text, /Current UTC time:/)
      assert.ok(text.includes(new Date(deadline).toISOString()))
    } else assert.match(text, /only when the user and DSH permissions allow/)
    const wire = await stream.options.onPayload(body, model)
    if (persistent) {
      assert.equal(wire.input.at(-1).role, 'developer')
      assert.match(wire.input.at(-1).content, /^Current UTC time:/)
    }
    assert.deepEqual(wire, { ...body, input: persistent ? [user, wire.input.at(-1)] : [user], reasoning: { effort, summary: 'auto' }, store: false })
  }))
  assert.equal(profiles.get(provider), profile)
  assert.equal(profile.piProvider.streamSimple(model, { messages }, options).options, options)
  assert.equal(model.compat.supportsMidConvoEffort, true)
})

test('Astra mode preserves system sections, tool declarations and legacy context', () => {
  const wrapped = modeProfiles(profiles, 'persistent', 'disabled', deadline).get(provider).piProvider
  const tools = [{ name: 'synthetic' }]
  const sections = { policy: 'unchanged' }
  for (const content of ['original', [{ type: 'text', text: 'original' }]]) {
    const original = Object.freeze({ role: 'system', content, toolsAdded: tools, sections })
    const [first, second] = wrapped.streamSimple(model, { messages: [original, user] }).context.messages
    assert.equal(first.toolsAdded, tools)
    assert.equal(first.sections, sections)
    assert.equal(second, user)
    assert.match(JSON.stringify(first.content), /original.*Persistent work/)
  }
  const legacy = wrapped.streamSimple(model, { messages, tools, systemPrompt: 'legacy' }).context
  assert.match(legacy.systemPrompt, /^legacy\n\nPersistent work/)
  assert.equal(legacy.messages, messages)
  assert.equal(legacy.tools, tools)
})

test('Ultra can target Sol without affecting Astra; Persistent remains Astra-only', async () => {
  const sol = { id: 'gpt-6.2-sol' }
  const wrapped = modeProfiles(profiles, 'ultra', 'max', undefined, sol.id).get(provider).piProvider
  const context = { messages }, options = { reasoning: 'low' }
  assert.equal(wrapped.streamSimple(model, context, options).options, options)
  const request = wrapped.streamSimple(sol, context, options)
  const wire = await request.options.onPayload({ input: [user] })
  assert.equal(wire.reasoning.effort, 'max')
  assert.throws(() => modeProfiles(profiles, 'persistent', 'disabled', deadline, sol.id), TypeError)
})

test('unknown modes and wire values fail closed, other models pass through untouched', () => {
  for (const [mode, effort] of [['persistent', 'high'], ['ultra', 'disabled'], ['ultra', 'ultra'], ['custom', 'low']]) {
    assert.throws(() => modeProfiles(profiles, mode, effort, deadline), TypeError)
  }
  assert.throws(() => modeProfiles(profiles, 'persistent', 'disabled'))
  const context = { messages }, options = { reasoning: 'low' }, other = { id: 'gpt-6.2-sol' }
  const result = modeProfiles(profiles, 'ultra', 'xhigh').get(provider).piProvider.streamSimple(other, context, options)
  assert.equal(result.model, other)
  assert.equal(result.context, context)
  assert.equal(result.options, options)
})
