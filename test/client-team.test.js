import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../client/index.js', import.meta.url), 'utf8')
const settle = () => new Promise(resolve => setImmediate(resolve))
function fixture() {
  const slots = [], calls = []
  let cursor, tree, focused
  const react = {
    createContext() { return {} },
    createElement(type, props, ...children) {
      if (typeof type === 'function') return type(props)
      const node = { type, props: props ?? {}, children, focus() { focused = node } }
      if (props?.ref) props.ref.current = node
      return node
    },
    useState(initial) {
      const i = cursor++
      if (!(i in slots)) slots[i] = initial
      return [slots[i], value => { slots[i] = value }]
    },
    useRef(initial) { return slots[cursor++] ??= { current: initial } },
    useId: () => String(cursor++), useCallback: fn => fn, useSyncExternalStore: (_, get) => get(),
    useLayoutEffect(fn, deps) {
      const i = cursor++
      if (!slots[i] || deps.some((v, j) => slots[i][j] !== v)) effects.push(fn)
      slots[i] = deps
    },
  }
  const context = { EventTarget, window: { __ModuleLoader__: { load(entry) { entry.factory(() => react) } } } }
  const marker = '    function UnifiedPicker('
  vm.runInNewContext(source.replace(marker, '    globalThis.ui = { TeamControl };\n' + marker), context)
  const settings = { status: 'ready', writable: true, revision: 7, value: { defaultEnabled: false } }
  const form = { getSnapshot: () => settings, mutate(ops, revision) { calls.push(['future', JSON.parse(JSON.stringify(ops)), revision]); return true } }
  const projections = { agentTeam: { enabled: true }, modelSelection: { lastUsed: { model: 'test' } } }
  const session = { subagent: null, openState: 'open' }, listed = {}
  const props = {
    sessionId: 'original', t: key => key, open: true, locked: false,
    team: { form, async rpc(...args) { calls.push(args); return { ok: true } } },
    useAccess: key => key === 'agentTeams/setEnabled', useProjection: (key, select) => select(projections[key]),
    useSession: select => select(session), useSessions: select => select({ byId: { original: listed } }),
  }
  const effects = []
  function render() {
    cursor = 0
    tree = context.ui.TeamControl(props)
    for (const effect of effects.splice(0)) effect()
    return tree
  }
  const nodes = n => !n || typeof n !== 'object' ? [] : [n, ...n.children.flatMap(nodes)]
  const buttons = () => nodes(tree).filter(x => x.type === 'button')
  const inputs = () => nodes(tree).filter(x => x.type === 'input')
  const toggle = i => { const { checked, onChange } = inputs()[i].props; onChange({ target: { checked: !checked } }) }
  render(); buttons()[0].props.onClick(); render()
  return { props, projections, session, listed, settings, calls, render, buttons, inputs, toggle,
    focused: () => focused, feedback: () => nodes(tree).find(n => n.props.className === 'gl-team-feedback')?.children[0] }
}

test('Team stays hidden without a root session, projection or permission; loading or busy cannot write', () => {
  for (const change of [f => { f.session.subagent = {} }, f => { f.listed.origin = 'subagent' },
    f => { f.session.removed = true }, f => { f.props.useAccess = () => false }, f => { delete f.projections.agentTeam }]) {
    const f = fixture(); change(f); assert.equal(f.render(), null); assert.equal(f.calls.length, 0)
  }
  for (const change of [f => { f.props.locked = true }, f => { delete f.projections.modelSelection }]) {
    const f = fixture(); change(f); f.render(); f.toggle(0); f.toggle(1); assert.equal(f.calls.length, 0)
  }
})

test('disable in used chat requires confirmation, cancel and Escape do not write, focus is restored', async () => {
  const f = fixture()
  f.toggle(0); f.render(); assert.equal(f.focused().children[0], 'cancel')
  f.buttons()[1].props.onClick(); f.render(); assert.equal(f.focused().type, 'input')
  f.toggle(0); f.render().props.onKeyDown({ key: 'Escape', preventDefault() {}, stopPropagation() {} })
  f.render(); assert.equal(f.calls.length, 0)
  f.toggle(0); f.render(); f.buttons()[2].props.onClick()
  assert.equal(f.focused().props.className, 'gl-team-summary')
  await settle(); f.render()
  assert.deepEqual(f.calls, [['original', false]])
  assert.equal(f.inputs()[0].props.checked, true, 'the projection, not the RPC response, owns the state')
  f.projections.agentTeam.enabled = false; f.render(); assert.equal(f.inputs()[0].props.checked, false)
})

test('new-chat preference is an isolated revisioned edit and never calls the current chat', async () => {
  const f = fixture(); f.toggle(1); await settle()
  assert.deepEqual(f.calls, [['future', [{ op: 'set', path: ['defaultEnabled'], value: true }], 7]])
  f.settings.writable = false; f.render(); f.toggle(1); assert.equal(f.calls.length, 1)
  delete f.settings.value.defaultEnabled; f.render(); assert.equal(f.inputs().length, 1)
})

test('single-flight on rapid input; failure cannot trigger a retry or disclose raw errors', async () => {
  const f = fixture(); f.projections.agentTeam.enabled = false; f.render()
  let reject, count = 0
  f.props.team.rpc = () => { count++; return new Promise((_, no) => { reject = no }) }
  f.toggle(0); f.toggle(0); f.render()
  assert.ok(f.inputs().every(node => node.props.disabled))
  reject(new Error('private-error')); await settle(); f.render()
  assert.equal(count, 1); assert.equal(f.feedback(), 'teamHere: teamFailed')
  assert.equal(f.inputs()[0].props.checked, false)
})
