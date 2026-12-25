import { randomUUID, createHash } from 'node:crypto'

export const LEGACY_KEY = 'llm-pi-ai/openai-codex'
export const accountIdentity = (id, issuer) => createHash('sha256').update(`${id}:${issuer}`).digest('hex')
export class AccountError extends Error {
  constructor(code) { super(code); this.code = code }
}
const fail = code => { throw new AccountError(code) }
const accountKey = id => id === 'legacy' ? LEGACY_KEY : `dsh-gpt-link/account-${id}`
const validSession = id => typeof id === 'string' && /^[a-zA-Z0-9_-]{1,160}$/.test(id)
const cleanLabel = label => {
  if (typeof label !== 'string' || !label.trim() || label.trim().length > 80) fail('INVALID_LABEL')
  return label.trim()
}

/** Metadata is durable storageDomain data; secret grants live only in credentials.
 * No token is ever copied from the legacy record. Its refresh lock remains the same.
 */
export class Accounts {
  constructor({ domain, credentials, isSessionBusy = () => false, parentSession = () => undefined, isAuthorizing = () => false,
    isRefreshing = () => false, requestCredentials, readTimeoutMs = 5000 }) {
    this.domain = domain
    this.credentials = credentials
    this.isSessionBusy = isSessionBusy
    this.parentSession = parentSession
    this.isAuthorizing = isAuthorizing
    this.isRefreshing = isRefreshing
    this.requestCredentials = requestCredentials
    this.readTimeoutMs = readTimeoutMs
    this.deletions = new Set()
    this.accounts = domain.table('accounts')
    this.sessions = domain.table('sessions')
    this.activeAccounts = new Map()
    this.activeSessions = new Map()
    this.removing = new Set()
    this.authorizing = new Set()
    this.tail = Promise.resolve()
    this.closed = false
  }
  exclusive(fn) {
    const result = this.tail.then(() => { if (this.closed) fail('PLUGIN_STOPPED'); return fn() })
    this.tail = result.catch(() => {})
    return result
  }
  // Only immutable reads may time out. Abandoning a write would allow a late
  // rotation to overwrite a new login or recreate a removed credential.
  async readCredential(method, key) {
    let timer
    try {
      return await Promise.race([this.credentials[method](key), new Promise((_, reject) => {
        timer = setTimeout(() => reject(new AccountError('CREDENTIAL_READ_FAILED')), this.readTimeoutMs)
      })])
    } catch { fail('CREDENTIAL_READ_FAILED') }
    finally { clearTimeout(timer) }
  }
  async initialize() {
    if (!this.accounts.get('legacy') && (await this.readCredential('describeRecord', LEGACY_KEY)).configured) {
      await this.accounts.put('legacy', { label: 'ChatGPT · текущий аккаунт', createdAt: Date.now() })
    }
  }
  assertAccount(id) {
    if (typeof id !== 'string' || !this.accounts.get(id) || this.removing.has(id)) fail('ACCOUNT_NOT_FOUND')
    return id
  }
  recordStore(id) {
    this.assertAccount(id)
    const key = accountKey(id)
    return {
      readRecord: async () => { this.assertAccount(id); return this.readCredential('readRecord', key) },
      describeRecord: async () => { this.assertAccount(id); return this.readCredential('describeRecord', key) },
      deleteRecord: async () => { this.assertAccount(id); return this.credentials.deleteRecord(key) },
    }
  }
  credentialStore(id) {
    this.assertAccount(id)
    const key = accountKey(id)
    const check = provider => { if (provider !== 'openai-codex') fail('INVALID_PROVIDER'); this.assertAccount(id) }
    return {
      read: async provider => { check(provider); return (await this.readCredential('readRecord', key))?.payload },
      list: async () => { this.assertAccount(id); return (await this.readCredential('describeRecord', key)).configured ? [{ providerId: 'openai-codex', type: 'oauth' }] : [] },
      modify: async (provider, mutate, options) => {
        check(provider)
        const stored = await this.credentials.modifyRecord(key, async current => {
          check(provider)
          // A cancelled login queued behind a different write must not commit
          // later. Once mutate starts, preserve the issuer's rotated grant.
          options?.signal?.throwIfAborted()
          const next = await mutate(current?.payload)
          check(provider)
          return next === undefined ? undefined : { kind: 'grant', payload: JSON.parse(JSON.stringify(next)) }
        })
        return stored?.payload
      },
      delete: async provider => { check(provider); await this.credentials.deleteRecord(key) },
    }
  }
  async snapshot(sessionId) {
    if (sessionId !== undefined && !validSession(sessionId)) fail('INVALID_SESSION')
    const accounts = await Promise.all([...this.accounts.entries()].filter(([id]) => !this.removing.has(id)).map(async ([id, meta]) => {
      const row = { id, label: meta.label, createdAt: meta.createdAt }
      try { return { ...row, configured: (await this.readCredential('describeRecord', accountKey(id))).configured } }
      catch { return { ...row, configured: false, credentialError: true } }
    }))
    return { accounts, sessionAccountId: sessionId === undefined ? null : this.sessions.get(sessionId)?.accountId ?? null }
  }
  async create(label) {
    return this.exclusive(async () => {
      const id = randomUUID()
      await this.accounts.put(id, { label: cleanLabel(label), createdAt: Date.now() })
      return id
    })
  }
  async rename(id, label) {
    return this.exclusive(async () => {
      this.assertAccount(id)
      await this.accounts.put(id, { ...this.accounts.get(id), label: cleanLabel(label) })
    })
  }
  async select(sessionId, id) {
    return this.exclusive(async () => {
      if (!validSession(sessionId)) fail('INVALID_SESSION')
      this.assertAccount(id)
      if (this.activeSessions.get(sessionId) || await this.isSessionBusy(sessionId)) fail('SESSION_BUSY')
      if (!(await this.readCredential('describeRecord', accountKey(id))).configured) fail('ACCOUNT_SIGNED_OUT')
      await this.sessions.put(sessionId, { accountId: id })
    })
  }
  async resolveSession(sessionId) {
    if (!validSession(sessionId)) fail('SESSION_ACCOUNT_REQUIRED')
    let id = this.sessions.get(sessionId)?.accountId
    // Only framework-declared subagents inherit. Ordinary forks/new sessions must
    // select explicitly. Persist the child binding before its first dispatch.
    if (!id) {
      const seen = new Set([sessionId])
      let cursor = sessionId
      for (let depth = 0; depth < 64 && !id; depth++) {
        cursor = this.parentSession(cursor)
        if (!cursor || seen.has(cursor)) break
        seen.add(cursor)
        id = this.sessions.get(cursor)?.accountId
      }
      if (id) { this.assertAccount(id); await this.sessions.put(sessionId, { accountId: id }) }
    }
    if (!id) fail('SESSION_ACCOUNT_REQUIRED')
    this.assertAccount(id)
    if (!(await this.readCredential('describeRecord', accountKey(id))).configured) fail('ACCOUNT_SIGNED_OUT')
    return id
  }
  async acquireSession(sessionId) {
    return this.exclusive(async () => {
      return this.reserveAccount(sessionId, await this.resolveSession(sessionId))
    })
  }
  // Native legacy routes reserve their explicit account without changing bindings.
  async acquireAccount(sessionId, accountId) {
    return this.exclusive(async () => {
      if (!validSession(sessionId)) fail('SESSION_ACCOUNT_REQUIRED')
      this.assertAccount(accountId)
      return this.reserveAccount(sessionId, accountId)
    })
  }
  // Call only inside the shared exclusive gate. A Host-only slot reservation
  // has no agent/session: it protects the account but creates no chat binding.
  async reserveAccount(sessionId, accountId) {
    if (this.authorizing.has(accountId) || this.isAuthorizing(accountId)) fail('LOGIN_IN_PROGRESS')
    const record = await this.readCredential('readRecord', accountKey(accountId))
    const issuerAccount = record?.payload?.accountId
    if (typeof issuerAccount !== 'string' || !issuerAccount) fail('ACCOUNT_SIGNED_OUT')
    // A re-login can choose another issuer account under the same display label.
    // Hash only public identity, never tokens, before persisting replay provenance.
    const replayIdentity = accountIdentity(accountId, issuerAccount)
    this.activeAccounts.set(accountId, (this.activeAccounts.get(accountId) ?? 0) + 1)
    if (sessionId !== undefined) this.activeSessions.set(sessionId, (this.activeSessions.get(sessionId) ?? 0) + 1)
    let released = false
    return { accountId, replayIdentity, release: () => {
      if (released) return
      released = true
      this.activeAccounts.set(accountId, this.activeAccounts.get(accountId) - 1)
      if (sessionId !== undefined) this.activeSessions.set(sessionId, this.activeSessions.get(sessionId) - 1)
    } }
  }
  assertIdle(id) {
    this.assertAccount(id)
    if (this.authorizing.has(id) || this.isAuthorizing(id)) fail('LOGIN_IN_PROGRESS')
    if (this.activeAccounts.get(id) || this.isRefreshing(id)) fail('ACCOUNT_BUSY')
    for (const [sessionId, binding] of this.sessions.entries()) {
      if (binding.accountId === id && this.isSessionBusy(sessionId)) fail('ACCOUNT_BUSY')
    }
  }
  async remove(id, dispose = async () => {}) {
    // Reserve under the same gate as dispatch. DSH serializes *all* credential
    // writes; do not hold our global gate while waiting for its document lock.
    const { deletion } = await this.exclusive(() => {
      this.assertIdle(id)
      // Existing legacy authorization remains managed by the original panel.
      if (id === 'legacy') fail('LEGACY_ACCOUNT_PROTECTED')
      this.removing.add(id)
      const deletion = Promise.resolve().then(async () => {
        try { await this.credentials.deleteRecord(accountKey(id)) }
        catch { fail('CREDENTIAL_DELETE_FAILED') }
        await dispose()
        // Preserve bindings: an absent account fails closed, never chooses another.
        await this.accounts.delete(id)
      }).finally(() => { this.removing.delete(id); this.deletions.delete(deletion) })
      this.deletions.add(deletion)
      return { deletion }
    })
    return deletion
  }
  key(id) { this.assertAccount(id); return accountKey(id) }
  async close() { this.closed = true; await this.tail; await Promise.allSettled([...this.deletions]); await this.domain.close() }
}
