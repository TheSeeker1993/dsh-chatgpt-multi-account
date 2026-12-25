import { Accounts, AccountError } from './accounts.js'
import { createAccountServices } from './auth.js'
import { installRouting, MODEL_IDS } from './routing.js'
import { createCatalogRegistry } from './catalog-registration.js'
import { installResetEndpoint } from './reset-host.js'
import { installChatDefaults } from './defaults-host.js'
import { installCatalogReport } from './catalog-report.js'

const HEADERS = { 'cache-control': 'no-store' }
export async function installMultiAccount(ctx, config) {
  const { defineDomain, domainTable } = await ctx.loader.import('@deepseek-ai/dsh-storage-domain')
  const { z } = await ctx.loader.import('zod')
  const spec = defineDomain({ name: 'chatgpt_accounts', version: 1, tables: {
    accounts: domainTable(z.object({ label: z.string().min(1).max(80), createdAt: z.number().finite() })),
    sessions: domainTable(z.object({ accountId: z.string().min(1) })),
  } })
  const domain = await ctx.storageDomain.open(spec)
  let services
  const accounts = new Accounts({ domain, credentials: ctx.credentials,
    requestCredentials: id => services.entry(id).quota.credentials,
    isRefreshing: id => services?.isRefreshing(id),
    isSessionBusy: sessionId => ctx.agents.get(sessionId)?.status === 'running',
    isAuthorizing: id => ctx.authorization.describe(accounts.key(id))?.inFlight === true,
    parentSession: sessionId => {
      const header = ctx.sessions.get(sessionId)?.header
      return header?.origin === 'subagent' ? header.parentSession : undefined
    } })
  ctx.effect(() => () => { services?.dispose(); return accounts.close() }, 'dsh-gpt-link: accounts')
  await accounts.initialize()
  services = await createAccountServices(ctx, accounts, config.cacheTtlMs)
  const catalogRegistry = createCatalogRegistry(MODEL_IDS)
  await installRouting(ctx, accounts, catalogRegistry, (id, issuer, signal) => services.entry(id).quota.refreshForDispatch(issuer, signal))
  await installChatDefaults(ctx, accounts)
  await installCatalogReport(ctx, accounts, catalogRegistry)
  installResetEndpoint(ctx, accounts, { onConsumed: id => services.entry(id).quota.forget() })
  function register(path, handle) {
    ctx.connection.fetch.register({ path, methods: ['GET', 'POST'], requestBody: 'buffered',
      async fetch(request) {
        try {
          // DSH checks browser Host/Origin and restricts exact Fetch routes to
          // the owner before dispatch. The bridge uses a synthetic URL here.
          const url = new URL(request.url)
          const body = request.method === 'POST' ? await request.json() : {}
          const result = await handle(request.method, url.searchParams, body)
          return Response.json(result, { headers: HEADERS })
        } catch (error) {
          const code = error instanceof AccountError ? error.code : error?.code === 'LOGIN_IN_PROGRESS' ? 'LOGIN_IN_PROGRESS' : 'REQUEST_FAILED'
          // Raw errors can include OAuth secrets; only bounded codes leave the Host.
          return Response.json({ error: code }, { status: code.includes('BUSY') || code === 'LOGIN_IN_PROGRESS' ? 409 : 400, headers: HEADERS })
        }
      },
    })
  }
  register('/api/chatgpt-accounts', async (method, query, body) => {
    const sessionId = body.sessionId ?? query.get('sessionId') ?? undefined
    let createdAccountId
    if (method === 'POST') {
      if (body.action === 'create') createdAccountId = await accounts.create(body.label)
      else if (body.action === 'rename') await accounts.rename(body.accountId, body.label)
      else if (body.action === 'select') await accounts.select(sessionId, body.accountId)
      else if (body.action === 'remove') await services.remove(body.accountId)
      else throw new AccountError('INVALID_ACTION')
    }
    const snapshot = await accounts.snapshot(sessionId)
    if (sessionId === undefined && accounts.searchSlotLabels) {
      const labels = accounts.searchSlotLabels()
      for (const row of snapshot.accounts) if (row.configured && labels.has(row.id)) row.searchSlotLabel = labels.get(row.id)
    }
    return { ...snapshot, ...(createdAccountId ? { createdAccountId } : {}) }
  })
  register('/api/chatgpt-auth', async (method, query, body) => {
    const id = body.accountId ?? query.get('accountId')
    const { login } = services.entry(id)
    if (method === 'GET') return login.status()
    if (body.action === 'login') return services.start(id, body.method)
    if (body.action === 'cancel') return login.cancel()
    if (body.action === 'answer' && Number.isSafeInteger(body.id) && typeof body.value === 'string') return login.answer(body.id, body.value)
    throw new AccountError('INVALID_ACTION')
  })
  register('/api/chatgpt-quota', async (method, query, body) => services.entry(body.accountId ?? query.get('accountId')).quota.read(method === 'POST'))
  return accounts
}
