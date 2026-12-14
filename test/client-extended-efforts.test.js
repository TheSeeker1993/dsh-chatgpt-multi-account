import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../client/index.js', import.meta.url), 'utf8')
const astra = 'gpt-6.3-astra'
const ids = ['low', 'medium', 'high', 'xhigh', 'max', 'ultra', 'persistent']
const levels = ids.map(id => ({ id }))
const model = id => ({ id, reasoning: { defaultEffort: 'medium', efforts: levels } })
const catalog = (id, reasoningLevels) => ({ rows: [{ id, reasoningLevels }] })
const fixture = () => {
  let definition, pending = null
  const calls = [], focusRef = { current: null }, document = { body: {} }
  document.activeElement = document.body
  const context = vm.createContext({ document, window: { __ModuleLoader__: { load(value) { definition = value } } }, EventTarget, Event, AbortController })
  const marker = '    function UnifiedPicker('
  vm.runInContext(source.replace(marker, '    globalThis.ui = { EffortPanel, visibleEffort, availableEfforts, accountEffortLocked, newChatCombo, copy };\n' + marker), context)
  definition.factory(() => ({
    createContext(value) { return { value } },
    createElement(type, props, ...children) { return { type, props: props ?? {}, children: children.flat(Infinity).filter(Boolean) } },
    useState() { return [pending, value => { pending = value }] },
    useRef() { return focusRef },
    useEffect(effect) { effect() },
  }))
  const render = (overrides = {}) => {
    const tree = context.ui.EffortPanel({ t: key => key, scope: 'chat/account/astra', levels, displayedEffort: 'high', fallback: 'medium',
      changeEffort: async (...args) => { calls.push(args); return true }, ...overrides })
    const all = node => [node, ...(node.children ?? []).flatMap(all)]
    const nodes = all(tree)
    return { toggle: nodes.find(n => n.props?.role === 'switch')?.props, card: id => nodes.find(n => n.props?.key === id)?.props,
      action: id => nodes.find(n => n.type === 'button' && n.children.includes(id))?.props.onClick,
      warning: nodes.find(n => n.props?.role === 'alert')?.children[0] }
  }
  return { ...context.ui, document, render, calls, remount() { pending = null } }
}

test('simple mode hides advanced efforts, cancels consent and permits explicit exit', () => {
  const f = fixture()
  const eligibleLevels = f.availableEfforts(model(astra), catalog(astra, ids))
  const simpleLevels = eligibleLevels.filter(level => f.visibleEffort(level.id, true))
  assert.deepEqual(Array.from(simpleLevels, level => level.id), ids.slice(0, 5))
  f.render().toggle.onChange()
  for (const id of ['persistent', 'ultra']) {
    assert.equal(f.visibleEffort(id, false), id)
    const panel = f.render({ levels: simpleLevels, displayedEffort: f.visibleEffort(id, true) })
    assert.equal(panel.toggle, undefined)
    assert.equal(panel.card('ultra'), undefined)
    assert.equal(panel.warning, undefined)
    assert.equal(panel.card('medium')['aria-pressed'], false)
    panel.card('medium').onClick()
  }
  assert.deepEqual(f.calls, [['medium', false], ['medium', false]])
  assert.equal(f.render().warning, undefined)
})

test('efforts intersect the selected account catalog and model; Astra keeps its pre-existing max', () => {
  const { availableEfforts } = fixture()
  const forModel = (id, values) => Array.from(availableEfforts(model(id), catalog(id, values)), level => level.id)
  assert.deepEqual(forModel(astra, ids), ids)
  assert.deepEqual(forModel(astra, []), ids.slice(0, 5))
  assert.deepEqual(forModel('gpt-6.2-sol', ids), ids.slice(0, 6))
  assert.deepEqual(forModel('gpt-6.2-sol', null), ids.slice(0, 4))
  assert.deepEqual(forModel('gpt-6-luna', ids), ids.slice(0, 5))
  assert.deepEqual(forModel('gpt-5.5', ids), ids.slice(0, 4))
  assert.deepEqual(forModel(astra, 'persistent'), ids.slice(0, 5))
  assert.deepEqual(Array.from(availableEfforts(model(astra), { ...catalog(astra, ids), stale: true }), level => level.id), ids.slice(0, 5))
})

test('focus returns to the initiating effort control on cancel and confirm without stealing other focus', () => {
  const f = fixture()
  let count = 0
  const origin = { isConnected: true, focus: () => { count++ } }
  f.render().toggle.onChange({ currentTarget: origin })
  f.render().action('cancel')()
  f.render()
  assert.equal(count, 1)
  f.render().card('ultra').onClick({ currentTarget: origin })
  f.render().action('effortEnable')()
  f.render({ selecting: true })
  assert.equal(count, 1)
  f.render({ displayedEffort: 'ultra' })
  assert.equal(count, 2)
  f.render().toggle.onChange({ currentTarget: origin })
  f.render().action('cancel')()
  f.document.activeElement = {}
  f.render()
  assert.equal(count, 2)
  assert.match(source, /h\(EffortPanel, \{ key: JSON.stringify\(\[effortScope, open\]\)/)
})

test('Persistent uses a separate confirmed switch, restores the exact former effort only in its scope', async () => {
  const f = fixture()
  assert.equal(f.render().card('persistent'), undefined)
  f.render().toggle.onChange()
  assert.equal(f.render().warning, 'persistentWarning')
  f.render().action('cancel')()
  assert.deepEqual(f.calls, [])
  f.render().toggle.onChange()
  f.render().action('effortEnable')()
  await new Promise(resolve => setImmediate(resolve))
  f.remount()
  const active = f.render({ displayedEffort: 'persistent' })
  assert.ok(active.toggle.checked && active.card('low').disabled)
  active.card('low').onClick()
  active.toggle.onChange()
  f.render({ displayedEffort: 'persistent', scope: 'another/account/astra', levels: levels.slice(0, 5) }).toggle.onChange()
  assert.deepEqual(f.calls, [['persistent', false], ['high', true], ['medium', true]])
  f.render().toggle.onChange()
  assert.deepEqual(f.calls.at(-1), ['persistent', false])
})

test('Ultra asks separately, cannot be selected when blocked and is not carried into defaults', async () => {
  const f = fixture()
  f.render({ disabled: true }).card('ultra').onClick()
  assert.equal(f.render().warning, undefined)
  f.render().card('ultra').onClick()
  assert.equal(f.render().warning, 'ultraWarning')
  f.render().action('effortEnable')()
  await new Promise(resolve => setImmediate(resolve))
  f.remount()
  f.render().card('ultra').onClick()
  assert.deepEqual(f.calls, [['ultra', false], ['ultra', false]])
  for (const reasoningEffort of ['persistent', 'ultra']) {
    const current = { provider: 'chatgpt-session', model: astra, reasoningEffort }
    assert.equal(f.newChatCombo(current, [model(astra)], { id: 'a', configured: true }, reasoningEffort, 'gpt'), null)
    assert.equal(f.accountEffortLocked(current), true)
    assert.equal(f.accountEffortLocked({ ...current, provider: 'other' }), false)
  }
  const other = f.render({ scope: null })
  assert.equal(other.toggle, undefined)
  assert.ok(other.card('persistent'))
  for (const lang of ['ru', 'en', 'zh', 'es', 'fr', 'de', 'pt', 'ja']) {
    for (const key of ['persistentWarning', 'ultraWarning', 'persistentLabel', 'effortCost', 'effortEnable', 'effortBeforeSwitch', 'catalogStale']) assert.ok(f.copy[lang][key])
  }
})

test('switches do not transfer an expensive mode to another account, provider, or model', async () => {
  const section = (start, end) => source.slice(source.indexOf(start), source.indexOf(end, source.indexOf(start)))
  const actions = [section('    const PUBLIC_MODEL_ADDITIONS =', '    const SUBAGENT_MODELS ='),
    section('    const availabilityExtensions =', '    const catalogCache ='),
    section('      const bindAccount =', '      const nativeModels ='), '({ pickAccount, choose })'].join('\n')
  for (const reasoningEffort of ['ultra', 'persistent']) {
    const calls = [], notices = []
    const current = { provider: 'chatgpt-session', model: astra, reasoningEffort }
    const target = { id: 'target', configured: true }, old = { id: 'old', configured: true }
    const cache = { ids: new Set([astra, 'gpt-6.2-sol']), rows: [] }
    const handlers = vm.runInNewContext(actions, {
      locked: false, busy: false, resetBusy: false, inFlight: { current: false }, snapshot: {}, selectedId: old.id, sessionId: 's',
      catalogCache: new Map([[target.id, cache], [old.id, cache]]), state: { current }, t: null, text: (_, key) => key,
      setError: value => { if (value) notices.push(value) }, setPreviewId() {}, setQuery() {}, setSelecting() {},
      directory: { store: { getSnapshot: () => ({ current }) }, select: async choice => { calls.push(choice); return { ok: true } } },
      mutate: async () => { calls.push('unexpected bind'); return true },
    })
    await handlers.pickAccount(target)
    await handlers.choose(target, current.provider, model(astra))
    await handlers.choose(old, current.provider, model(astra))
    assert.deepEqual(notices, ['effortBeforeSwitch', 'effortBeforeSwitch'])
    assert.deepEqual(calls, [])
    await handlers.choose(old, current.provider, model('gpt-6.2-sol'))
    await handlers.choose(null, 'other', model('other-model'))
    assert.deepEqual(calls.map(value => value.reasoningEffort), ['medium', 'medium'])
  }
})
