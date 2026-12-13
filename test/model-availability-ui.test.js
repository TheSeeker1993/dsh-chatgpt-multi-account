import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const settle = () => new Promise(resolve => setImmediate(resolve))
const source = readFileSync(new URL('../client/index.js', import.meta.url), 'utf8')
const nativeIds = ['gpt-6-astra', 'gpt-6.1-sol', 'gpt-6-sol', 'gpt-6-luna', 'gpt-5.6-sol', 'gpt-5.6-terra', 'gpt-5.6-luna']
const additions = ['gpt-6.3-astra', 'gpt-5.5']
const extensions = ['gpt-6.2-sol', 'gpt-6.2-astra', 'gpt-6.1-terra', ...additions]
const models = [...nativeIds, ...extensions].map(id => ({ id }))
const report = rows => ({ checkedAt: 1, error: null, models: rows })
const listed = (...ids) => report(ids.map(id => ({ id, visibility: 'list' })))
const response = data => ({ ok: true, json: async () => data })
function fixture(fetch) {
  const slots = [], effects = []
  let cursor = 0, definition, now = 1000
  const React = {
    createContext(value) { return { value } },
    createElement() { return null },
    useRef(initial) { const i = cursor++; return slots[i] ??= { current: initial } },
    useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], v => { slots[i] = typeof v === 'function' ? v(slots[i]) : v }] },
    useEffect(effect, deps) { const i = cursor++; if (!slots[i] || deps.some((v, j) => v !== slots[i].deps[j])) effects.push(() => { slots[i]?.cleanup?.(); slots[i] = { deps, cleanup: effect() } }) },
  }
  const context = vm.createContext({ window: { __ModuleLoader__: { load(v) { definition = v } } }, EventTarget, Event, AbortController, fetch, Date: { now: () => now } })
  const marker = '    function UnifiedPicker('
  assert.equal(source.split(marker).length, 2)
  vm.runInContext(source.replace(marker, '    globalThis.helpers = {useAvailableCatalog, invalidateCatalog, filterAvailableModels, refreshCatalog, catalogCache};\n' + marker), context)
  definition.factory(() => React)
  return { ...context.helpers,
    render(enabled = true, accountId = 'a', configured = true) { cursor = 0; const ids = context.helpers.useAvailableCatalog(enabled, accountId, configured).ids; effects.splice(0).forEach(effect => effect()); return ids },
    advance(ms) { now += ms },
    unmount() { slots.forEach(slot => slot?.cleanup?.()) },
  }
}
const ids = value => Array.from(value)
const visible = (f, available, current) => Array.from(f.filterAvailableModels(models, available, current), row => row.id)

test('closed, other tab, unconfigured and missing accounts never request; open GET explicitly names preview account', async () => {
  const calls = []
  const g = fixture(async (path, options) => { calls.push({ path, options }); return response(listed(extensions[0])) })
  calls.length = 0
  g.render(false); g.render(true, null); g.render(true, 'signed-out', false)
  assert.equal(calls.length, 0)
  g.render(true, 'preview / account'); await settle()
  assert.equal(calls.length, 1)
  assert.equal(calls[0].path, 'api/chatgpt-catalog-report?accountId=preview%20%2F%20account')
  assert.equal(calls[0].options.method, 'GET')
  assert.equal(calls[0].options.body, undefined)
  assert.equal(calls[0].options.cache, 'no-store')
  assert.equal(calls[0].options.credentials, 'same-origin')
  assert.deepEqual(ids(g.render(true, 'preview / account')), [extensions[0]])
  g.unmount()
  assert.equal(calls[0].options.signal.aborted, false)
  assert.match(source, /useAvailableCatalog\(open && tab === 'gpt', previewAccount\?\.id, previewAccount\?\.configured\)/)
  assert.match(source, /previewIsCurrent \? currentBase : null/)
})

test('only five extensions are filtered; visibility alone decides availability, never native flags', async () => {
  const f = fixture(async () => response(report([
    ...nativeIds.map(id => ({ id, visibility: 'hide' })),
    { id: extensions[0], visibility: 'list', toolMode: 'unsupported', responsesLite: true, experimentalToolNames: [] },
    { id: extensions[1], visibility: 'hide', toolMode: 'function', responsesLite: false },
    { id: extensions[2], visibility: null },
  ])))
  assert.deepEqual(visible(f, f.render()), nativeIds)
  await settle()
  assert.deepEqual(visible(f, f.render()), [extensions[0], ...nativeIds])
  f.unmount()
})

test('Astra 6.3 leads the picker, Sol and Astra 6.2 follow, 5.5 is excluded', () => {
  const f = fixture(() => { throw Error('unexpected network') })
  const input = [...models].reverse()
  const before = input.map(m => m.id)
  const shown = f.filterAvailableModels(input, new Set(extensions), 'gpt-6.2-sol').map(m => m.id)
  assert.deepEqual(shown.slice(0, 3), ['gpt-6.3-astra', 'gpt-6.2-sol', 'gpt-6.2-astra'])
  assert.ok(!shown.includes('gpt-5.5'))
  assert.deepEqual(input.map(m => m.id), before)
  f.unmount()
})

test('new models need list visibility from the preview account, even if marked current', async () => {
  const f = fixture(async url => response(report(additions.map((id, i) => ({ id, visibility: url.endsWith('=a') === (i === 0) ? 'list' : 'hide' })))))
  for (const [i, account] of ['a','b'].entries()) {
    f.render(true, account); await settle()
    const allowed = f.render(true, account)
    assert.deepEqual(visible(f, allowed, additions[1-i]), i === 0 ? [additions[0], ...nativeIds] : nativeIds)
  }
  f.unmount()
})

test('fresh results survive reopening; invalidated lookups can retry after errors', async () => {
  const calls = [], replies = [listed(...extensions), Error('offline'), listed(extensions[1])]
  const f = fixture(async (_path, options) => { calls.push(options); const reply = replies.shift(); if (reply instanceof Error) throw reply; return response(reply) })
  f.render(); await settle()
  f.advance(60000); f.render(false); assert.deepEqual(ids(f.render()), extensions)
  assert.equal(calls.length, 1)
  f.invalidateCatalog('a'); await settle()
  assert.deepEqual(ids(f.render()), [])
  f.render(false); f.render(); await settle()
  assert.deepEqual(ids(f.render()), [extensions[1]])
  f.unmount()
})

test('manual refresh and reopening after expiry update the preview; failure preserves models but marks stale', async () => {
  const replies = [listed(extensions[0]), listed(extensions[1]), { error: 'CATALOG_TIMEOUT' }, listed(extensions[2])]
  const f = fixture(async () => response(replies.shift()))
  f.render(); await settle()
  await Promise.all([f.refreshCatalog('a', true), f.refreshCatalog('a', true)])
  assert.deepEqual(ids(f.render()), [extensions[1]])
  f.advance(300001); f.render(false); f.render(); await settle()
  assert.deepEqual(ids(f.render()), [extensions[1]])
  assert.equal(f.catalogCache.get('a').stale, true)
  f.render(false); f.render(); await settle()
  assert.deepEqual(ids(f.render()), [extensions[2]])
  assert.equal(f.catalogCache.get('a').stale, undefined)
  assert.match(source, /refreshCatalog\(previewAccount.id, true\)/)
  f.unmount()
})

test('account switch isolates late responses, remount reuses cache, invalidation aborts pending work', async () => {
  const pending = []
  const f = fixture((path, options) => new Promise(resolve => pending.push({ path, options, resolve })))
  f.render(true, 'a')
  f.render(false, 'a'); f.render(true, 'a')
  assert.equal(pending.length, 1)
  assert.deepEqual(ids(f.render(true, 'b')), [])
  assert.equal(pending[0].options.signal.aborted, false)
  pending[1].resolve(response(listed(extensions[1]))); await settle()
  assert.deepEqual(ids(f.render(true, 'b')), [extensions[1]])
  pending[0].resolve(response(listed(extensions[0]))); await settle()
  assert.deepEqual(ids(f.render(true, 'b')), [extensions[1]])
  assert.deepEqual(ids(f.render(true, 'a')), [extensions[0]])
  f.invalidateCatalog('a')
  f.unmount(); f.invalidateCatalog('a')
  assert.equal(pending[2].options.signal.aborted, true)
  pending[2].resolve(response(listed(...extensions))); await settle()
  assert.deepEqual(ids(f.render(false, 'a')), [])
  const g = fixture(async () => response(listed()))
  assert.deepEqual(ids(g.render(false, 'b')), [])
  g.unmount()
})

test('lookup failure silently retains current 6.2 only for matching session account, and never hides native seven', async () => {
  const f = fixture(async () => { throw Error('offline') })
  f.render(); await settle()
  const available = f.render()
  assert.deepEqual(visible(f, available, extensions[0]), [extensions[0], ...nativeIds])
  assert.deepEqual(visible(f, available, null), nativeIds)
  assert.match(source, /state\.current\?\.provider === 'chatgpt-session' && previewAccount\?\.id === selectedId/)
  f.unmount()
})
