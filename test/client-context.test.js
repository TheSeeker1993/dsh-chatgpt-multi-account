import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../client/index.js', import.meta.url), 'utf8')
const astra = 'gpt-6.3-astra', sol = 'gpt-6.2-sol'
const alias = (id, size) => `${id}--ctx-${size}k`
const models = id => [id, ...[272, 500, 872].map(size => alias(id, size))].map(id => ({ id }))
const catalog = (id, extra) => ({ checkedAt: Date.now(), rows: [{ id, visibility: 'list', contextWindow: 272000, maxContextWindow: 872000, ...extra }] })
function fixture() {
  let definition
  const context = vm.createContext({ window: { __ModuleLoader__: { load(value) { definition = value } } }, EventTarget, Event, AbortController })
  const marker = '    function UnifiedPicker('
  vm.runInContext(source.replace(marker, `    globalThis.ui = { copy, baseModelId, contextChoices, ContextButtons, newChatCombo, availableEfforts, customContext };
${marker}`), context)
  definition.factory(() => ({
    createContext(value) { return { value } },
    createElement(type, props, ...children) { return { type, props: props ?? {}, children: children.flat(Infinity).filter(Boolean) } },
  }))
  return context.ui
}

test('context buttons use exact aliases from the group and current non-stale list evidence, never a duplicate default', () => {
  const { contextChoices, baseModelId } = fixture()
  function ids(id, rows = catalog(id), group = models(id)) { return Array.from(contextChoices(id, group, rows), choice => choice.id) }
  assert.deepEqual(ids(astra), [astra, alias(astra, 500), alias(astra, 872)])
  for (const id of [sol, 'gpt-6.1-sol', 'gpt-6.1-terra']) assert.deepEqual(ids(id), [alias(id, 272), id, alias(id, 872)])
  assert.deepEqual(ids(astra, catalog(astra, { maxContextWindow: 871999 })), [astra, alias(astra, 500)])
  assert.deepEqual(ids(astra, catalog(astra, { maxContextWindow: null, contextWindow: 500000 })), [astra, alias(astra, 500)])
  assert.deepEqual(ids(astra, catalog(astra), [{ id: astra }, { id: alias(astra, 872) }]), [astra, alias(astra, 872)])
  for (const rows of [catalog(sol), catalog(astra, { visibility: 'hide' }), { ...catalog(astra), stale: true },
    { ...catalog(astra), checkedAt: Date.now() - 300001 }, { checkedAt: Date.now(), rows: [...catalog(astra).rows, ...catalog(astra).rows] }]) {
    assert.deepEqual(ids(alias(astra, 872), rows, models(astra)), [astra])
  }
  for (const id of [alias('other', 872), alias(sol, 500), alias(astra, 272), alias(astra, 888), alias(astra, 500) + '-other']) assert.equal(baseModelId(id), id)
  assert.equal(baseModelId(alias(astra, 872)), astra)
})

test('alias targets keep the base effort permissions but are not new-chat defaults', () => {
  const { availableEfforts, newChatCombo, customContext, ContextButtons, contextChoices, copy } = fixture()
  const id = alias(astra, 872), levels = ['low', 'max', 'ultra', 'persistent']
  const model = { id, reasoning: { efforts: levels.map(id => ({ id })) } }
  assert.deepEqual(Array.from(availableEfforts(model, catalog(astra, { reasoningLevels: levels })), effort => effort.id), levels)
  assert.equal(newChatCombo({ provider: 'chatgpt-session', model: id }, [model], { id: 'a', configured: true }, 'low', 'gpt'), null)
  assert.equal(customContext({ provider: 'other', model: id }), false)
  for (const lang of ['ru', 'en', 'zh', 'ja', 'fr', 'es', 'de', 'pt']) {
    for (const key of ['contextLabel', 'contextDefault', 'contextHint', 'contextBeforeSwitch']) assert.ok(copy[lang][key])
  }
  const tree = ContextButtons({ t: key => key, choices: contextChoices(id, models(astra), catalog(astra)), current: id })
  assert.equal(tree.props.role, 'group')
  assert.deepEqual(Array.from(tree.children.filter(child => child.props.type === 'button'), child => child.props['aria-pressed']), [false, false, true])
})

function picker({ simple = false, orphan = false, busy = false, stale = false, model = astra, effort = 'ultra' } = {}) {
  const { contextChoices, baseModelId, customContext } = fixture()
  const calls = [], errors = [], selectedId = orphan ? null : 'a', current = { provider: 'chatgpt-session', model, reasoningEffort: effort }
  const availableCatalog = { ...catalog(astra), stale }, currentBase = baseModelId(model), custom = customContext(current)
  const ctx = { contextChoices, baseModelId, customContext, selectedId, custom, currentBase, simple, busy, resetBusy: false, inFlight: { current: false },
    open: true, tab: 'gpt', selectedAccount: orphan ? undefined : { configured: true }, previewIsCurrent: !orphan,
    availableCatalog, catalogCache: new Map([[selectedId, availableCatalog]]), emptyCatalog: { rows: [] }, group: { models: models(astra) },
    state: { current }, currentModel: { id: model }, canResetContext: custom, t: null, ContextButtons: 'buttons', h: (_, props) => props,
    selecting: false, setSelecting() {}, setError: e => { if (e) errors.push(e) }, setPreviewId() {}, text: (_, key) => key,
    directory: { store: { getSnapshot: () => ({ current }) }, select: async value => { calls.push({ ...value }); return { ok: true } } },
    mutate: () => { throw Error('Must never bind a context alias') },
  }
  const section = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)))
  const handlers = vm.runInNewContext([section('      const bindAccount =', '      const pickAccount ='),
    section('      const contextChoicesForChat =', '      const changeEffort ='), ';({ contextButtons, changeContext, bindAccount })'].join('\n'), ctx)
  return { ...handlers, ctx, calls, errors }
}

test('advanced-only controls preserve the exact effort and reject stale, busy or cross-chat actions', async () => {
  for (const effort of ['high', 'max', 'persistent', 'ultra']) {
    const f = picker({ effort })
    assert.equal(f.contextButtons.choices.length, 3)
    await f.changeContext(alias(astra, 872))
    assert.deepEqual(f.calls, [{ provider: 'chatgpt-session', model: alias(astra, 872), reasoningEffort: effort }])
  }
  for (const patch of [{ simple: true }, { orphan: true }, { busy: true }, { stale: true }]) {
    const f = picker(patch)
    if (!patch.busy) assert.equal(f.contextButtons, null)
    await f.changeContext(alias(astra, 872))
    assert.deepEqual(f.calls, [])
  }
  const f = picker()
  await f.changeContext(alias(sol, 872))
  f.ctx.directory.store.getSnapshot = () => ({ current: { ...f.ctx.state.current, reasoningEffort: 'high' } })
  await f.changeContext(alias(astra, 872))
  assert.deepEqual(f.calls, [])
})

test('custom context never transfers accounts; simple mode, stale and orphan sessions can still restore the base', async () => {
  for (const patch of [{ simple: true }, { stale: true }, { simple: true, orphan: true }, { orphan: true }]) {
    const f = picker({ model: alias(astra, 872), ...patch })
    await assert.rejects(f.bindAccount({ id: 'b' }), /contextBeforeSwitch/)
    if (patch.simple) assert.equal(f.contextButtons, null)
    await f.changeContext(astra)
    assert.deepEqual(f.calls, [{ provider: 'chatgpt-session', model: astra, reasoningEffort: 'ultra' }])
  }
})
