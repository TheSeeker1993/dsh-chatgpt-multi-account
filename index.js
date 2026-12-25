import { installMultiAccount } from './multi/host.js'
import { installChatGPTSearch } from './search/provider.js'
import { installAutomaticSearch } from './search/auto.js'
import { installSlotSearch } from './search/slots.js'

export const name = 'dsh-chatgpt-multi-account'
export const inject = ['connection', 'credentials', 'authorization', 'storageDomain', 'llm', 'agents', 'sessions', 'loader']

/** Standalone bundle: one authenticated API and one serialized login path. */
export async function apply(ctx, config = {}) {
  const accounts = await installMultiAccount(ctx, config)
  const chatgpt = await installChatGPTSearch(ctx, accounts, { register: false })
  try { await installSlotSearch(ctx, accounts, chatgpt) }
  catch { ctx.logger.warn('ChatGPT: chatgptSlotSearch unavailable; check local slot metadata and service registration.') }
  // Optional Host services: search never changes settings or enables itself on load.
  ctx.inject(['web', 'settings'], async child => {
    child.web.registerSearchProvider(chatgpt.provider)
    await installAutomaticSearch(child, chatgpt.provider)
  })
}
