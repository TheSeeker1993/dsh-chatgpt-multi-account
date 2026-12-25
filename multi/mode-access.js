import { setTimeout as delay } from 'node:timers/promises'
import { createCatalogReporter, transientCatalogError } from './catalog-report.js'
import { catalogIdentity } from './catalog-registration.js'
import { MODEL_IDS } from './routing.js'
import { grantOf, isExpired } from '../lib/quota/grant.js'

function reject(code = 'MODE_UNAVAILABLE') {
  throw Object.assign(new Error(code), { code })
}

async function verifyIdentity(accounts, id, replayIdentity) {
  let grant
  try { grant = grantOf(await accounts.recordStore(id).readRecord()) } catch {}
  const issuer = grant?.accountId
  if (typeof issuer !== 'string' || !issuer || catalogIdentity(id, issuer) !== replayIdentity) reject('CATALOG_ACCOUNT_CHANGED')
  return grant
}

// The routing lease remains held for the whole call. The read-only reporter
// acquires its own short reservation and never changes registered profiles.
export function createModeAccess(accounts, { fetch, refreshForDispatch, timeoutMs, retryDelayMs = 500, LlmError } = {}) {
  const reporter = createCatalogReporter({ accounts, fetch, timeoutMs, omitDuplicates: true, dispatch: true })
  const shutdown = new AbortController()
  async function check(accountId, replayIdentity, modelId, mode, signal, size) {
    const windowOnly = size !== undefined && mode === undefined
    if (!MODEL_IDS.includes(modelId) || modelId === 'gpt-5.5' || (!windowOnly && !['max', 'ultra', 'persistent'].includes(mode))
      || (mode === 'persistent' && modelId !== 'gpt-6.3-astra') || (mode === 'ultra' && modelId.endsWith('-luna'))) reject()
    const grant = await verifyIdentity(accounts, accountId, replayIdentity)
    signal?.throwIfAborted()
    if (refreshForDispatch && isExpired(grant, Date.now() + 300_000)) {
      await refreshForDispatch(accountId, grant.accountId, signal)
      signal?.throwIfAborted()
      await verifyIdentity(accounts, accountId, replayIdentity)
    }
    let report = await reporter.report(accountId)
    signal?.throwIfAborted()
    if (transientCatalogError(report.error)) {
      // Only retry discovery. No generation, refresh, account switch or stale permission.
      const stop = signal ? AbortSignal.any([signal, shutdown.signal]) : shutdown.signal
      await delay(retryDelayMs, undefined, { signal: stop })
      await verifyIdentity(accounts, accountId, replayIdentity)
      stop.throwIfAborted()
      report = await reporter.report(accountId)
      stop.throwIfAborted()
      if (transientCatalogError(report.error)) {
        const message = `${report.error}: не удалось получить каталог моделей ChatGPT после двух попыток. Генерация не началась. Повторите запрос или выберите штатный размер контекста и обычный уровень рассуждений.`
        if (typeof LlmError?.fromFailure === 'function') throw LlmError.fromFailure({ code: 'DISCOVERY_FAILED', message })
        throw Object.assign(new Error(message), { code: report.error })
      }
    }
    if (report.error) reject(report.error)
    await verifyIdentity(accounts, accountId, replayIdentity)
    signal?.throwIfAborted()
    const row = report.models.find(model => model.id === modelId)
    if (row?.visibility !== 'list') reject()
    if (size !== undefined && (![272000, 500000, 872000].includes(size) || size > Math.max(row.contextWindow ?? 0, row.maxContextWindow ?? 0))) reject('CONTEXT_WINDOW_UNAVAILABLE')
    if (windowOnly) return
    if (!row.reasoningLevels.includes(mode)) reject()
    if (mode === 'persistent') return 'disabled'
    if (mode === 'max') return 'max'
    // Ultra is an orchestration alias, not a wire effort. Never invent access
    // to max or send unrecognized values from account metadata.
    if (row.reasoningLevels.includes(row.multiAgentReasoningEffort)) return row.multiAgentReasoningEffort
    if (row.reasoningLevels.includes('max')) return 'max'
    reject()
  }
  check.dispose = () => { shutdown.abort(); return reporter.dispose() }
  return check
}
