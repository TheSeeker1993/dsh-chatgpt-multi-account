import { AsyncLocalStorage } from 'node:async_hooks'
import { channel } from 'node:diagnostics_channel'
import { retryAfterMs } from '../lib/protocol/retry.js'

// pi-ai 1.9 wraps the response in an Error and drops its headers. Correlate
// only our own native token POST, without replacing fetch or reading bodies.
// Non-Undici transports still get the normal header/error and backoff paths.
const scope = new AsyncLocalStorage()
const created = channel('undici:request:create')
const received = channel('undici:request:headers')
export async function observeRetryAfter(run, hint) {
  const requests = new WeakSet()
  function start(event) {
    if (scope.getStore() !== hint) return
    const r = event?.request
    if (r?.method === 'POST' && r.origin === 'https://auth.openai.com' && r.path === '/oauth/token') requests.add(r)
  }
  function headers(event) {
    if (!requests.has(event?.request)) return
    try {
      const { statusCode, headers } = event.response
      if (statusCode !== 429 && statusCode < 500) return
      for (let i = 0; i < headers.length; i += 2) {
        if (String(headers[i]).toLowerCase() === 'retry-after') hint.ms = retryAfterMs(String(headers[i + 1]))
      }
    } catch { /* Optional metadata must never interrupt a provider request. */ }
  }
  created.subscribe(start)
  received.subscribe(headers)
  try { return await scope.run(hint, run) }
  finally { created.unsubscribe(start); received.unsubscribe(headers) }
}

const revoked = new Set(['invalid_grant', 'refresh_token_expired', 'refresh_token_reused', 'refresh_token_invalidated', 'refresh_token_revoked'])
const network = new Set(['ENOTFOUND', 'ECONNRESET', 'ECONNREFUSED', 'EAI_AGAIN', 'ENETUNREACH', 'UND_ERR_SOCKET'])
export function refreshFailure(error, hint = {}) {
  let status = null, reason = 'unknown', wait = hint.ms || 0
  for (let depth = 0; error && depth < 6; depth++, error = error.cause) {
    const message = typeof error.message === 'string' ? error.message : ''
    if (error.code === 'CREDENTIAL_READ_FAILED' || message === 'Credential store read failed for openai-codex') {
      return { stage: 'credentials', reason: 'read' }
    }
    const match = /^OpenAI Codex token refresh failed \(([45]\d\d)\): /.exec(message)
    const http = match ? Number(match[1]) : error.status ?? error.response?.status
    if (Number.isInteger(http) && http >= 400 && http <= 599) {
      status = http
      const headers = error.headers ?? error.response?.headers
      wait = Math.max(wait, retryAfterMs(headers?.get?.('retry-after') ?? headers?.['retry-after']))
      if (http === 400 || http === 401) {
        let body = error
        if (match && message.length <= 8192) {
          try { body = JSON.parse(message.slice(match[0].length)) } catch {}
        }
        const code = typeof body?.error === 'string' ? body.error : body?.error?.code ?? body?.code
        if (revoked.has(code)) return { reason: 'revoked', status }
      }
    }
    if (error.name === 'TimeoutError' || /^(ETIMEDOUT|UND_ERR_\w+_TIMEOUT)$/.test(error.code)
      || /^OpenAI Codex token refresh error: .*tim(e|ed) ?out/i.test(message.slice(0, 256))) reason = 'timeout'
    else if (network.has(error.code) || /^(OpenAI Codex token refresh error:|fetch failed)/i.test(message)) reason = 'network'
    else if (message.startsWith('OpenAI Codex token refresh response missing fields:') || message === 'Failed to extract accountId from token' || error instanceof SyntaxError) reason = 'invalid'
  }
  return { reason: status ? 'http' : reason, status, wait }
}
