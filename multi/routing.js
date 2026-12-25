import { modeProfiles } from './codex-modes.js'
import { imageBudget, installMedia, mediaProfiles } from './media.js'
import { createMediaReplay } from './media-replay.js'
import { installMediaTools } from './media-tools.js'
import { contextRoutes, contextDescriptor, contextProfiles } from './context-windows.js'

export const SESSION_PROVIDER = 'chatgpt-session'
const NATIVE_PROVIDER = 'openai-codex'
export const MODEL_IDS = Object.freeze([
  'gpt-6.3-astra', 'gpt-6.2-sol', 'gpt-6.2-astra', 'gpt-6.1-terra',
  'gpt-6-astra', 'gpt-6.1-sol', 'gpt-6-sol', 'gpt-6-luna',
  'gpt-5.6-sol', 'gpt-5.6-terra', 'gpt-5.6-luna', 'gpt-5.5',
])

const contexts = contextRoutes(MODEL_IDS)

// Finite catalog extension, not arbitrary model aliases. Contexts were observed in
// the account's Codex catalog; output limits/API reference prices come from
// https://developers.openai.com/api/docs/models/{model-id}.md (2026-11-18).
// API prices are estimates for accounting, not the cost of ChatGPT OAuth quota.
const BASE_EFFORTS = Object.freeze({ off: null, minimal: null, low: 'low', medium: 'medium', high: 'high', xhigh: 'xhigh', max: null })
const MAX_EFFORTS = Object.freeze({ ...BASE_EFFORTS, max: 'max' })
export const modelEfforts = id => MODEL_IDS.includes(id) && id !== 'gpt-5.5' ? MAX_EFFORTS : BASE_EFFORTS

const MODEL_EXTENSIONS = Object.freeze({
  // Codex bundled catalog 219674a (2026-12-12): default window, not the optional 872k maximum.
  // API output/pricing cross-checked against the OpenAI entry on models.dev. DSH only offers
  // the text/image Responses path. Codex modes are translated separately per request.
  'gpt-6.3-astra': Object.freeze({ name: 'GPT-6.3 Astra', contextWindow: 272000, input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 }),
  'gpt-6.2-sol': Object.freeze({ name: 'GPT-6.2 Sol', contextWindow: 500000, input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 }),
  'gpt-6.2-astra': Object.freeze({ name: 'GPT-6.2 Astra', contextWindow: 272000, input: 8, output: 40, cacheRead: 0.4, cacheWrite: 10 }),
  'gpt-6.1-terra': Object.freeze({ name: 'GPT-6.1 Terra', contextWindow: 500000, input: 1, output: 5, cacheRead: 0.05, cacheWrite: 1.25 }),
})

function extensionModel(catalog, id) {
  const extension = MODEL_EXTENSIONS[id]
  const template = extension && catalog.find(model => model.id === 'gpt-6.1-sol')
  if (!template) return undefined
  const { name, contextWindow, input, output, cacheRead, cacheWrite } = extension
  return {
    ...template, id, name, contextWindow, maxTokens: 128000,
    input: Object.freeze(['text', 'image']),
    cost: Object.freeze({ input, output, cacheRead, cacheWrite,
      tiers: Object.freeze([Object.freeze({ inputTokensAbove: 272000,
        input: input * 2, output: output * 1.5, cacheRead: cacheRead * 2, cacheWrite: cacheWrite * 2 })]),
    }),
  }
}

function failure(code, message) {
  return Object.assign(new Error(message), { code })
}

// These are adapter-local transport copies, never edits to the durable request.
function nativeRequest(options, accountId) {
  return {
    ...options,
    provider: NATIVE_PROVIDER,
    messages: options.messages.map(message => message.role === 'assistant'
      && (message.source?.provider === SESSION_PROVIDER || message.source?.provider === NATIVE_PROVIDER)
      ? (() => {
          const { replayState, ...source } = message.source
          const tagged = replayState?.response
          return { ...message, source: {
            ...source, provider: NATIVE_PROVIDER,
            ...(source.provider === SESSION_PROVIDER && contexts.get(source.model) ? { model: contexts.base(source.model) } : {}),
            ...(tagged?.gptLinkAccount === accountId && tagged?.format === 'dsh-gpt-link/account-v1'
              ? { replayState: { ...replayState, response: tagged.nativeResponse } } : {}),
          } }
        })()
      : message),
  }
}

/** Immutable common catalog: account identity affects authentication, never model capabilities. */
export function commonProfiles(nativeProvider, resolveRetryPolicy, registered = []) {
  const catalog = nativeProvider.getModels()
  const models = Object.freeze([...MODEL_IDS.filter(id => id !== 'gpt-5.5' || catalog.some(model => model.id === id)).map(id => {
    const found = catalog.find(model => model.id === id) ?? extensionModel(catalog, id)
    if (!found) throw failure('UNKNOWN_MODEL', `Bundled Codex catalog lacks required model ${id}`)
    return Object.freeze({
      ...found,
      thinkingLevelMap: modelEfforts(id),
    })
  }), ...registered])
  const provider = Object.freeze({
    ...nativeProvider,
    getModels: () => models,
    stream: (...args) => nativeProvider.stream(...args),
    streamSimple: (...args) => nativeProvider.streamSimple(...args),
  })
  return new Map([[NATIVE_PROVIDER, Object.freeze({
    provider: NATIVE_PROVIDER,
    displayName: 'ChatGPT (session account)',
    piProvider: provider,
    reasoning: 'low',
    streamIdleTimeoutMs: 120000,
    ...imageBudget,
    // PiAiAdapter receives a resolved profile, bypassing DSH's config defaults.
    requestImageBudgetCount: 20,
    maxImageBytes: 1048576,
    requestImagePixelBudget: 4194304,
    // Older DSH adapters read the public field directly.
    requestImageMaxBytes: 1048576,
    retryPolicy: resolveRetryPolicy(undefined),
    modelErrors: new Map(),
    configuredMaxTokens: new Map(),
  })]])
}

function sessionModel(model) {
  const result = { ...model, provider: SESSION_PROVIDER }
  if (!model.reasoning?.efforts || modelEfforts(model.id) !== MAX_EFFORTS || model.id.endsWith('-luna')) return result
  const efforts = [...model.reasoning.efforts, { id: 'ultra', name: 'Ultra' }]
  if (model.id === 'gpt-6.3-astra') efforts.push({ id: 'persistent', name: 'Persistent' })
  return { ...result, reasoning: { ...model.reasoning, efforts } }
}

const DAY = 86400000
const deadlineFailure = () => failure('REASONING_DEADLINE_EXCEEDED', 'Persistent: истёк срок в 24 часа. Упростите задачу или добавьте контекст.')

/** Dependency injection keeps routing/lease behavior testable without importing the Host runtime. */
export function createRoutingAdapter({ LlmAdapter, LlmError, metadataAdapter, makeAccountAdapter, registry, checkMode, prepareMedia, now = Date.now }, accounts) {
  const delegates = new Map()
  const credentialsFor = id => accounts.requestCredentials?.(id) ?? accounts.credentialStore(id)
  // Same user turn across tool calls and retries. No history or account data goes to disk.
  const deadlines = new Map()
  function deadlineFor(options, identity) {
    const user = options.messages.findLast(message => message.role === 'user')
    const key = JSON.stringify([options.sessionId, identity, options.model])
    const prior = deadlines.get(key)
    if (prior && (!user?.id || prior.turn === user.id)) return prior.until
    if (options.purpose) return now() + DAY
    if (!prior && deadlines.size >= 4096) {
      for (const [id, entry] of deadlines) if (entry.until < now() - DAY) deadlines.delete(id)
    }
    if (!prior && deadlines.size >= 4096) throw failure('MODE_CAPACITY', 'Persistent session limit reached')
    const until = now() + DAY
    deadlines.set(key, { turn: user?.id, until })
    return until
  }
  const delegateFor = id => {
    if (typeof id !== 'string' || !id) throw failure('SESSION_ACCOUNT_REQUIRED', 'Select a ChatGPT account for this session')
    if (!delegates.has(id)) delegates.set(id, makeAccountAdapter(credentialsFor(id)))
    return delegates.get(id)
  }
  return new class extends LlmAdapter {
    providerInfo() { return { id: SESSION_PROVIDER, name: 'ChatGPT (session account)' } }
    providerRetryPolicy() { return metadataAdapter.providerRetryPolicy(NATIVE_PROVIDER) }
    imageRequestTarget(_provider, model, image) { return metadataAdapter.imageRequestTarget(NATIVE_PROVIDER, contexts.base(model), image) }
    async listModels() {
      // DSH selectModel requires the ID in this account-less list. Only sanitized
      // profiles are advertised here; authorization is verified under a lease.
      return (await metadataAdapter.listModels(NATIVE_PROVIDER)).map(sessionModel).flatMap(contexts.list)
    }
    async resolveModel(_provider, model, signal) {
      return contextDescriptor(sessionModel(await metadataAdapter.resolveModel(NATIVE_PROVIDER, contexts.base(model), signal)), contexts.get(model))
    }
    async prepareCall(_provider, model, signal) {
      const prepared = await metadataAdapter.prepareCall(NATIVE_PROVIDER, contexts.base(model), signal)
      return { model: contextDescriptor(sessionModel(prepared.model), contexts.get(model)), stream: options => this.stream(options) }
    }
    async *stream(options) {
      if (options.provider !== SESSION_PROVIDER) throw failure('NO_ADAPTER', 'Unexpected ChatGPT provider route')
      if (typeof options.sessionId !== 'string' || !options.sessionId) {
        throw failure('SESSION_ACCOUNT_REQUIRED', 'A session is required to select a ChatGPT account')
      }
      options.signal?.throwIfAborted()
      // Acquire exactly once. A lease prevents rebind/removal until this iterator settles.
      const lease = accounts.acquireSession
        ? await accounts.acquireSession(options.sessionId)
        : { accountId: await accounts.resolveSession(options.sessionId), release() {} }
      let timeout, timer
      try {
        options.signal?.throwIfAborted()
        if (registry?.has(options.model) && !registry.allowed(lease.accountId, lease.replayIdentity, options.model)) {
          throw failure('UNKNOWN_MODEL', 'Catalog model is not confirmed for the bound ChatGPT account')
        }
        const replayIdentity = lease.replayIdentity ?? lease.accountId
        const request = nativeRequest(options, replayIdentity)
        const route = contexts.get(options.model)
        if (route) request.model = route.model
        else if (options.model?.includes('--ctx-')) throw failure('UNKNOWN_MODEL', 'Unknown context window')
        // Signal before PiAiAdapter reads all images in parallel. DSH owns the
        // durable projection and retry; never trim messages or retry here.
        if (typeof LlmError?.fromFailure === 'function') {
          let count = 0
          for (const message of request.messages) {
            if (message.role !== 'user' && message.role !== 'tool') continue
            for (const block of message.content ?? []) if (block.type === 'image' && block.offloaded !== true) count++
          }
          const { maxRequestImages, imageOffloadCountQuantum: quantum } = imageBudget
          if (count > maxRequestImages) {
            const offloadImages = Math.ceil((count - maxRequestImages) / quantum) * quantum
            throw LlmError.fromFailure({ code: 'IMAGE_OFFLOAD_REQUIRED', offloadImages,
              message: `ChatGPT: ${count}/${maxRequestImages} изображений. DSH требуется выгрузить ${offloadImages} старых изображений. Если повтор не произошёл, проверьте поддержку IMAGE_OFFLOAD_REQUIRED в туннеле и DSH.` })
          }
        }
        const mode = options.reasoningEffort
        const special = mode === 'persistent' || mode === 'ultra'
        const gated = special || (mode === 'max' && request.model !== 'gpt-6.3-astra')
        let variant = route ? { route } : undefined
        if (gated || route) {
          const wire = await checkMode(lease.accountId, replayIdentity, request.model, gated ? mode : undefined, options.signal, route?.size)
          options.signal?.throwIfAborted()
          if (special) {
            // PiAiAdapter validates its own enum before invoking the provider.
            request.reasoningEffort = mode === 'persistent' ? 'high' : wire
            variant = { ...variant, mode, wire, model: request.model }
            if (mode === 'persistent') {
              variant.deadline = deadlineFor(request, replayIdentity)
              const remaining = variant.deadline - now()
              if (remaining <= 0) throw deadlineFailure()
              timeout = new AbortController()
              timer = setTimeout(() => timeout.abort(deadlineFailure()), remaining)
              timer.unref?.()
              request.signal = options.signal ? AbortSignal.any([options.signal, timeout.signal]) : timeout.signal
            }
          }
        }
        if (prepareMedia && request.model === 'gpt-6.3-astra') {
          const attachment = await prepareMedia(request, options, replayIdentity)
          request.signal?.throwIfAborted()
          if (attachment) variant = { ...variant, attachment }
        }
        const adapter = variant ? makeAccountAdapter(credentialsFor(lease.accountId), variant) : delegateFor(lease.accountId)
        const prepared = await adapter.prepareCall(NATIVE_PROVIDER, request.model, request.signal)
        request.signal?.throwIfAborted()
        for await (const chunk of prepared.stream(request)) {
          request.signal?.throwIfAborted()
          if (chunk.type === 'finish' && ['stop', 'tool-calls', 'max-tokens'].includes(chunk.reason?.kind)) {
            variant?.attachment?.accepted?.()
          }
          // Native response IDs/signatures can be account-bound. Preserve replay only
          // when the next dispatch authenticates as the same explicitly bound account.
          yield chunk.type === 'finish' && chunk.replayState
            ? { ...chunk, replayState: { ...chunk.replayState, response: {
                format: 'dsh-gpt-link/account-v1', gptLinkAccount: replayIdentity,
                nativeResponse: chunk.replayState.response,
              } } }
            : chunk
        }
        request.signal?.throwIfAborted()
      } catch (error) {
        if (timeout?.signal.aborted || (timeout && /reasoning_deadline_exceeded/i.test(error?.message))) throw deadlineFailure()
        throw error
      } finally {
        clearTimeout(timer)
        await lease.release()
      }
    }
  }()
}

/** Install a separate route; the existing openai-codex adapter and its grant remain untouched. */
export async function installRouting(ctx, accounts, registry, refreshForDispatch) {
  const [{ LlmAdapter, LlmError, resolveRetryPolicy, resolveImageAttachmentAccess, isAgentLoopRequest }, { PiAiAdapter }, { openaiCodexProvider }] = await Promise.all([
    ctx.loader.import('@deepseek-ai/dsh-llm'),
    ctx.loader.import('@deepseek-ai/dsh-llm-pi-ai'),
    ctx.loader.import('@earendil-works/pi-ai/providers/openai-codex'),
  ])
  const nativeProvider = openaiCodexProvider()
  let profiles = commonProfiles(nativeProvider, resolveRetryPolicy), version = registry?.version
  const currentProfiles = () => {
    if (version !== registry?.version) {
      profiles = commonProfiles(nativeProvider, resolveRetryPolicy, registry.models())
      version = registry.version
    }
    return profiles
  }
  // Never discover another account's ambient environment credentials.
  const authContext = { env: async () => undefined, fileExists: async () => false }
  const makeAccountAdapter = (credentials, variant) => new PiAiAdapter({
    profiles: variant ? () => {
      const base = currentProfiles()
      const scoped = variant.route ? contextProfiles(base, variant.route) : base
      const modes = variant.mode ? modeProfiles(scoped, variant.mode, variant.wire, variant.deadline, variant.model) : scoped
      return variant.attachment ? mediaProfiles(modes, variant.attachment) : modes
    } : currentProfiles,
    resolveApiKey: async () => undefined,
    auth: { credentials, authContext },
    resolveAttachments: () => ctx.get('attachments'),
    resolveImageAccess: (attachments, ref) => resolveImageAttachmentAccess(
      attachments, path => ctx.get('fs')?.processPathFromHostPath(path), ref,
    ),
  })
  const metadataAdapter = makeAccountAdapter({
    read: async () => undefined, list: async () => [],
    modify: async () => { throw failure('NO_CREDENTIAL_STORE', 'Catalog does not authenticate') },
    delete: async () => { throw failure('NO_CREDENTIAL_STORE', 'Catalog does not authenticate') },
  })
  const { createModeAccess } = await import('./mode-access.js')
  const checkMode = createModeAccess(accounts, { refreshForDispatch, LlmError })
  ctx.effect(() => () => checkMode.dispose(), 'dsh-gpt-link: reasoning catalog')
  const replay = createMediaReplay(ctx, accounts)
  const prepareMedia = installMedia(ctx, isAgentLoopRequest, contexts.base, undefined, replay)
  if (prepareMedia) ctx.inject(['tools'], child => installMediaTools(child, replay.authorize))
  const adapter = createRoutingAdapter({ LlmAdapter, LlmError, metadataAdapter, makeAccountAdapter, registry, checkMode, prepareMedia }, accounts)
  return ctx.llm.registerAdapter([SESSION_PROVIDER], adapter)
}
