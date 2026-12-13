const PROVIDER = 'openai-codex'
const ASTRA = 'gpt-6.3-astra'
const ULTRA_EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max']

// Only the request-local transcript gets these hints. Keep the original tools,
// system sections and message identities intact for normal-mode replay.
function withGuidance(context, guidance) {
  const [first, ...rest] = context.messages
  if (first?.role === 'system') {
    const content = Array.isArray(first.content)
      ? [...first.content, { type: 'text', text: guidance }]
      : [first.content, guidance].filter(Boolean).join('\n\n')
    return { ...context, messages: [{ ...first, content }, ...rest] }
  }
  // Older pi-ai versions keep the system prompt outside the transcript.
  if ('systemPrompt' in context || 'tools' in context) {
    return { ...context, systemPrompt: [context.systemPrompt, guidance].filter(Boolean).join('\n\n') }
  }
  return { ...context, messages: [{ role: 'system', content: guidance, timestamp: 0 }, ...context.messages] }
}

/** Derive a private snapshot for one eligible Codex model, not a new account or route. */
export function modeProfiles(profiles, mode, wireEffort, deadlineMs, targetModel = ASTRA) {
  const persistent = mode === 'persistent'
  if (persistent ? targetModel !== ASTRA || wireEffort !== 'disabled' : mode !== 'ultra' || !ULTRA_EFFORTS.includes(wireEffort)) {
    throw new TypeError('Invalid Codex mode or reasoning effort')
  }
  const deadline = persistent ? new Date(deadlineMs).toISOString() : undefined
  const profile = profiles.get(PROVIDER)
  const native = profile.piProvider
  const piProvider = Object.freeze({
    ...native,
    streamSimple(model, context, options = {}) {
      if (model.id !== targetModel) return native.streamSimple(model, context, options)
      const guidance = persistent
        ? `Persistent work. Deadline: ${deadline}. ` +
          'Use permitted tools to work through the requested task and verify progress. Finish as soon as the task is complete. ' +
          'Stop on cancellation, at the deadline, or when blocked by missing input or permission. Report unfinished work accurately.'
        : 'For complex tasks, consider delegating independent parts only when the user and DSH permissions allow it. ' +
          'Check delegated results before relying on them. Do simple tasks directly.'
      // Suppress pi-ai effort pins at their source, including providerThinkingLevel
      // in the returned assistant message. Never persist an override in replay.
      const local = { ...model, compat: { ...model.compat, supportsMidConvoEffort: false } }
      return native.streamSimple(local, withGuidance(context, guidance), {
        ...options,
        transport: 'sse',
        async onPayload(body, descriptor) {
          // Applied after pi-ai's enum clamping and any earlier payload hook.
          const payload = await options.onPayload?.(body, descriptor) ?? body
          const input = payload.input.filter(item => item.type !== 'configuration_update')
          // A moving timestamp in the leading system prompt invalidates the entire cached prefix.
          if (persistent) input.push({ role: 'developer', content: `Current UTC time: ${new Date().toISOString()}` })
          return {
            ...payload,
            input,
            reasoning: { ...payload.reasoning, effort: wireEffort },
          }
        },
      })
    },
  })
  // The routing layer owns the absolute deadline across calls. Allow long SSE
  // pauses only in this dedicated snapshot, never on a normal or Ultra stream.
  return new Map(profiles).set(PROVIDER, Object.freeze({
    ...profile, piProvider, ...(persistent ? { streamIdleTimeoutMs: 86400000 } : {}),
  }))
}
