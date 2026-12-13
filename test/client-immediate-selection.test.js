import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../client/index.js', import.meta.url), 'utf8')
function excerpt(start, end) {
  const i = source.indexOf(start), j = source.indexOf(end, i)
  assert.ok(i >= 0 && j > i)
  return source.slice(i, j)
}
const handlers = excerpt('      const bindAccount =', '      const nativeModels =')
const reasoning = excerpt('      const changeEffort =', '      const filter = query')
const publicModels = excerpt('    const PUBLIC_MODEL_ADDITIONS =', '    const SUBAGENT_MODELS =')
const availability = excerpt('    const availabilityExtensions =', '    const catalogCache =')

function fixture({ provider = 'chatgpt-session', model = 'standard', reasoningEffort = 'low', confirmedLevels = [], busy = false, resetBusy = false, confirmed = [], cached = [], failModel = false } = {}) {
  const calls = [], notices = []
  const current = { provider, model, reasoningEffort }
  const target = { id: 'target', configured: true }
  const emptyCatalog = { ids: new Set(), rows: [] }
  const catalogCache = new Map(cached.map(([accountId, ids]) => [accountId, { ids: new Set(ids), rows: [] }]))
  const refreshCatalog = async id => { calls.push(['catalog', id]); catalogCache.set(id, { ids: new Set(confirmed), rows: confirmed.map(id => ({ id, reasoningLevels: confirmedLevels })) }); return catalogCache.get(id) }
  const directory = {
    store: { getSnapshot: () => ({ current }) },
    select: async value => { calls.push(['model', JSON.parse(JSON.stringify(value))]); return failModel ? { ok: false, error: { message: 'synthetic failure' } } : { ok: true } },
  }
  const ctx = { SUBAGENT_MODELS: ['standard', 'gpt-6.3-astra', 'gpt-5.5'], catalogCache, emptyCatalog, refreshCatalog,
    locked: false, busy, resetBusy, inFlight: { current: false }, snapshot: {}, selectedId: 'old', sessionId: 'synthetic',
    setError: key => { if (key) notices.push(key) }, setQuery() {}, setPreviewId() {}, setSelecting() {},
    directory, state: { current }, currentModel: { id: model }, levels: [{ id: 'low' }, { id: 'high' }], displayedEffort: 'low', text: (_, key) => key, t: null,
    mutate: async body => { calls.push(['bind', body.accountId]); return true },
  }
  const actions = vm.runInNewContext(`${publicModels}\n${availability}\n${handlers}\n${reasoning}\n({ pickAccount, choose, changeEffort })`, ctx)
  return { ...actions, target, calls, notices }
}

test('account click immediately binds on GPT and non-GPT routes without touching the model', async () => {
  for (const provider of ['chatgpt-session', 'deepseek']) {
    const f = fixture({ provider })
    await f.pickAccount(f.target)
    assert.deepEqual(f.calls, [['bind', 'target']])
  }
})

test('catalog-gated current model requires evidence for the clicked account before rebinding', async () => {
  for (const model of ['gpt-6.2-sol', 'gpt-6.3-astra', 'gpt-5.5']) {
    const f = fixture({ model })
    await f.pickAccount(f.target)
    assert.deepEqual(f.calls, [['catalog', 'target']])
    assert.deepEqual(f.notices, ['pickerChooseCompatible'])
    const allowed = fixture({ model, confirmed: [model] })
    await allowed.pickAccount(allowed.target)
    assert.deepEqual(allowed.calls, [['catalog', 'target'], ['bind', 'target']])
  }
})

test('ordinary Max rebinds only if the new account confirms Max for that same model', async () => {
  const model = 'gpt-6.2-sol'
  for (const supported of [true, false]) {
    const f = fixture({ model, reasoningEffort: 'max', cached: [['target', [model]]], confirmed: [model], confirmedLevels: supported ? ['max'] : ['high'] })
    await f.pickAccount(f.target)
    assert.deepEqual(f.calls, supported ? [['catalog', 'target'], ['bind', 'target']] : [['catalog', 'target']])
    assert.deepEqual(f.notices, supported ? [] : ['effortBeforeSwitch'])
  }
  const f = fixture({ model, reasoningEffort: 'persistent' })
  await f.pickAccount(f.target)
  assert.deepEqual(f.calls, [])
  assert.deepEqual(f.notices, ['effortBeforeSwitch'])
})

test('new model click refuses an unlisted route on both bound and preview accounts', async () => {
  for (const model of ['gpt-6.3-astra', 'gpt-5.5']) {
    for (const id of ['old', 'target']) {
      const f = fixture()
      await f.choose({ id, configured: true }, 'chatgpt-session', { id: model })
      assert.deepEqual(f.notices, ['pickerChooseCompatible']); assert.deepEqual(f.calls, [])
    }
  }
})

test('new model click uses only the target account catalog; a listed route binds then selects', async () => {
  for (const id of ['gpt-6.3-astra', 'gpt-5.5']) {
    const other = fixture({ cached: [['old', [id]]] })
    await other.choose(other.target, 'chatgpt-session', { id })
    assert.deepEqual(other.calls, []); assert.deepEqual(other.notices, ['pickerChooseCompatible'])
    const allowed = fixture({ cached: [['target', [id]]] })
    await allowed.choose(allowed.target, 'chatgpt-session', { id })
    assert.deepEqual(allowed.calls, [['bind', 'target'], ['model', { provider: 'chatgpt-session', model: id }]])
  }
})

test('busy or reset-pending account clicks do not bind', async () => {
  for (const patch of [{ busy: true }, { resetBusy: true }]) {
    const f = fixture(patch)
    await f.pickAccount(f.target)
    assert.deepEqual(f.calls, [])
  }
})

test('reasoning changes only the current model; unsupported and duplicate efforts are no-ops', async () => {
  const f = fixture()
  await f.changeEffort('low'); await f.changeEffort('invalid'); await f.changeEffort('high')
  assert.deepEqual(f.calls, [['model', { provider: 'chatgpt-session', model: 'standard', reasoningEffort: 'high' }]])
})

test('explicit model choice reports partial failure after binding with no retry', async () => {
  const f = fixture({ failModel: true })
  await f.choose(f.target, 'chatgpt-session', { id: 'standard' })
  assert.deepEqual(f.calls, [['bind', 'target'], ['model', { provider: 'chatgpt-session', model: 'standard' }]])
  assert.deepEqual(f.notices, ['pickerPartial synthetic failure'])
})
