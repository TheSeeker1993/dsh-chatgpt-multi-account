const ASTRA = new Set(['gpt-6.3-astra', 'gpt-6.3-astra--ctx-500k', 'gpt-6.3-astra--ctx-872k'])
const UNAVAILABLE = 'No eligible media replay. Do not retry. Ask the owner to upload via + → Attach audio or video · Astra (/astra-media) in this chat.'
const REQUESTED = 'Replay requested for the next model step. Use only the media actually supplied; if absent, ask the owner to upload again. Do not retry.'

// Lookup is synchronous and scoped. Only execution can request an attachment;
// the transport owns the binding, issuer, upload provenance and one-shot grant.
function routeOf(ctx, agent) {
  if (!agent?.id || ctx.agents.get(agent.id) !== agent || agent.session?.id !== agent.id) return
  const header = agent.session.header
  if (!header || header.origin === 'subagent' || (header.delegationDepth ?? 0) !== 0) return
  const route = agent.model.current()
  if (route?.provider === 'chatgpt-session' && ASTRA.has(route.model)) return route.model
}

function executionOf(ctx, exec) {
  const agent = exec.agent
  const model = routeOf(ctx, agent)
  if (!model || agent.status !== 'running' || ctx.agents.currentInitiator() !== agent ||
      exec.toolStep?.agent !== agent || exec.parent !== undefined || !exec.signal || exec.signal.aborted ||
      typeof exec.callId !== 'string' || !exec.callId.trim() || exec.rootCallId !== exec.callId) return
  const session = agent.session
  const config = session.requestHeader()?.config
  if (config?.provider !== 'chatgpt-session' || config.model !== model) return
  const { openTurnStartSeq: turn, lastStepBoundary: step } = ctx.agents.turnBoundaryOf(session)
  if (!Number.isSafeInteger(turn) || turn < 0 || step?.kind !== 'start' || !(step.seq > turn)) return
  return { session, model, turn, step: step.seq }
}

async function ownerTurn(session, turn) {
  // Never recover authority from a previous turn or an inherited fork. Bound
  // the lookup even for a long-running loop; an ambiguous source is a denial.
  const events = await session.readEvents(Math.max(turn, session.seq - 512), session.seq)
  const event = events.findLast(e => e.type === 'user/message' && ['user', 'retry'].includes(e.data.source?.kind))
  const source = event?.data.source
  return source?.kind === 'user' && typeof source.rpcId === 'string' && !!source.rpcId && source.principal === undefined &&
    event.seq > turn && event.surfaceOp === 'append' && session.isOwnSeq(event.seq) && session.surface.nodes.includes(event.seq)
}

/** Optional DSH tool service. No paths, file ids, media bytes or account selectors are model arguments. */
export function installMediaTools(ctx, authorize) {
  if (typeof authorize !== 'function' || typeof ctx.tools?.include !== 'function' ||
      typeof ctx.agents?.turnBoundaryOf !== 'function' || typeof ctx.agents.currentInitiator !== 'function') return
  const attempted = new WeakMap()
  const shutdown = new AbortController()
  ctx.effect(() => () => shutdown.abort(), 'chatgpt: media tools')
  function definition(name, kind, action) {
    return {
      name, host: 'independent',
      description: `${action} the most recent ${kind} uploaded by the owner with GPT-6.3 Astra in this chat. No paths. Only if the requested media or part is missing from this step. If unavailable, ask for a new upload via + → /astra-media.`,
      parameters: { type: 'object', properties: kind === 'audio' ? {
        part: { type: 'integer', enum: [1, 2], description: 'For a split recording use 2 to hear the remaining audio after part 1. Omit for a normal replay or the first part. Only one call per turn.' },
      } : {}, additionalProperties: false },
      output: { schema: { type: 'string' }, render: (_, value) => [{ type: 'text', text: value }] },
      async execute(args, exec) {
        try {
          const current = executionOf(ctx, exec)
          if (!current || shutdown.signal.aborted || exec.name !== name || !exec.toolStep.declares(exec.definition)) throw Error()
          const { session, model, turn, step } = current
          if (attempted.get(session) === turn) throw Error()
          // Claim the turn before any await. A missing file, bad arguments, or
          // failed authorization cannot trigger an endless replay/tool cycle.
          attempted.set(session, turn)
          if (!args || typeof args !== 'object' || Array.isArray(args) || Object.keys(args).some(key =>
            kind !== 'audio' || key !== 'part' || ![1, 2].includes(args.part))) throw Error()
          const selection = Object.hasOwn(args, 'part') ? { part: args.part } : {}
          const signal = AbortSignal.any([exec.signal, shutdown.signal])
          const live = () => {
            const state = executionOf(ctx, exec)
            return !signal.aborted && state?.session === session && state.model === model && state.turn === turn && state.step === step
          }
          if (!await ownerTurn(session, turn) || !live()) throw Error()
          if (await authorize({ sessionId: session.id, kind, callId: exec.callId, model, signal, ...selection }) !== true || !live()) throw Error()
          return REQUESTED
        } catch {
          // Failed tool results must never activate the next-step transport.
          throw new Error(UNAVAILABLE)
        }
      },
    }
  }
  const tools = [definition('listen_audio', 'audio', 'Listen again to'), definition('view_video', 'video', 'Review sampled frames and available sound from')]
  function visible(agent) {
    if (shutdown.signal.aborted) return false
    // DSH uses the unscoped catalog to detect conflicts and configure masks.
    // A standalone execution still needs the exact live model step above.
    if (agent === undefined) return true
    if (!routeOf(ctx, agent)) return false
    return !attempted.has(agent.session) || attempted.get(agent.session) !== ctx.agents.turnBoundaryOf(agent.session).openTurnStartSeq
  }
  return ctx.tools.include({
    get(name, agent) {
      const tool = tools.find(t => t.name === name)
      return tool && visible(agent) ? tool : undefined
    },
    getAll: agent => visible(agent) ? tools : [],
  })
}
