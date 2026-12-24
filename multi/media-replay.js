// An upload must have reached this session's own Astra account successfully.
// Store only provenance, never encoded data, file paths or credentials. A Host
// reload or a new Session object requires the owner to attach the file again.
export function createMediaReplay(ctx, accounts) {
  const uploads = new WeakMap(), grants = new WeakMap()
  const boundary = session => ctx.agents.turnBoundaryOf(session)
  const visible = (session, seq) => session.isOwnSeq(seq) && session.surface.nodes.includes(seq)

  function remember(session, kind, event, ref, identity, separate = false) {
    if (!identity || !visible(session, event.seq)) return
    const saved = uploads.get(session) ?? new Map()
    saved.set(kind, { seq: event.seq, messageId: event.data.id, attachmentId: ref.attachmentId, identity, separate })
    uploads.set(session, saved)
  }

  async function authorize({ sessionId, kind, callId, signal, model, part }) {
    const session = ctx.sessions.get(sessionId)
    const upload = uploads.get(session)?.get(kind)
    if (!upload || !callId || signal.aborted || !visible(session, upload.seq)) return false
    if (part !== undefined && (kind !== 'audio' || ![1, 2].includes(part) || (part === 2 && !upload.separate))) return false
    const { lastStepBoundary: step, openTurnStartSeq: turn } = boundary(session)
    if (step?.kind !== 'start' || turn == null || grants.get(session)?.turn === turn) return false
    const lease = await accounts.acquireSession(sessionId)
    try {
      const current = boundary(session)
      if (signal.aborted || lease.replayIdentity !== upload.identity || ctx.sessions.get(sessionId) !== session ||
        current.openTurnStartSeq !== turn || current.lastStepBoundary?.kind !== 'start' || current.lastStepBoundary.seq !== step.seq ||
        grants.get(session)?.turn === turn) return false
      grants.set(session, { upload, turn, step: step.seq, callId, model, kind, part })
      return true
    } finally { await lease.release() }
  }

  // Match the exact tool result in the very next main request. A stale tool
  // result, failed call, changed account, compacted upload or fresh prompt is inert.
  function take(session, options, step, turn) {
    const grant = grants.get(session)
    if (!grant) return
    grants.delete(session)
    if (grant.turn !== turn || grant.step >= step.seq || grant.model !== options.model ||
      !visible(session, grant.upload.seq) || session.seq - grant.step > 512) return
    const result = options.messages.findLast(m => m.role === 'tool' && m.toolCallId === grant.callId)
    if (!result?.id || result.isError || result.source?.kind !== 'tool' || result.source.callId !== grant.callId) return
    return { ...grant, result }
  }

  function deferOffload(session, grant, step) {
    if (grants.has(session) || grant.retry || !visible(session, grant.upload.seq)) return
    const { result, ...receipt } = grant
    grants.set(session, { ...receipt, retry: { step: step.seq, seq: session.seq, resultId: result.id } })
  }

  async function resolve(session, grant, step, identity) {
    const { upload, kind, result } = grant
    if (!identity || identity !== upload.identity || !visible(session, upload.seq) || uploads.get(session)?.get(kind) !== upload) return
    const events = await session.readEvents(grant.step, session.seq)
    if (grant.retry && (step.seq !== grant.retry.step || result.id !== grant.retry.resultId ||
      !events.some(e => e.seq >= grant.retry.seq && e.type === 'image/offload'))) return
    const starts = events.filter(e => e.type === 'step/start')
    if (starts.length !== 2 || starts[0].seq !== grant.step || starts[1].seq !== step.seq ||
      events.some(e => e.seq > step.seq && e.type === 'user/message' && ['user', 'retry'].includes(e.data.source?.kind))) return
    const receipt = events.find(e => e.type === 'tool/result' && e.data.message?.id === result.id)
    if (!receipt || receipt.seq >= step.seq || receipt.surfaceOp !== 'append' || !visible(session, receipt.seq) ||
      receipt.data.error || receipt.data.message.isError || receipt.data.message.toolCallId !== grant.callId) return
    const [event] = await session.readEvents(upload.seq, upload.seq + 1)
    if (event?.seq !== upload.seq || event.type !== 'user/message' || event.surfaceOp !== 'append' ||
      event.data.id !== upload.messageId || event.data.source?.kind !== 'user' || event.data.source.principal !== undefined ||
      !event.data.source.rpcId) return
    return event.data.content.find(b => b.type === 'file' && b.attachment.attachmentId === upload.attachmentId)
  }
  return { remember, authorize, take, resolve, deferOffload }
}
