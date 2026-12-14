import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../client/index.js', import.meta.url), 'utf8')
const astra = { provider: 'chatgpt-session', model: 'gpt-6.3-astra' }
const file = new File(['synthetic'], 'recording.OGG', { type: 'audio/ogg' })

function fixture() {
  const calls = [], errors = [], picker = { current: null }
  const marker = '    function UnifiedPicker('
  const context = vm.createContext({ EventTarget, window: { __ModuleLoader__: {
    load(entry) { entry.factory(() => ({
      createElement: (type, props, ...children) => ({ type, props, children }),
      createContext: () => ({}), useState: () => [null, key => errors.push(key)],
      useRef: () => picker, useId: () => 'notice',
    })) },
  } } })
  vm.runInContext(source.replace(marker, '    globalThis.ui = { isAstraRoute, addMediaDraft, mediaDraftService, AstraMedia, copy };\n' + marker), context)
  const service = {
    resolveDraftAttachments: () => [],
    createDrafts(id, files, ordinary) {
      calls.push(['create', id, ...files, ordinary]); return [{ kind: 'file', id: 'media', file: files[0] }]
    },
    releaseDraftAttachments(drafts) { calls.push(['release', drafts[0].id]) },
  }
  const inputActions = { addAttachments(ids) { calls.push(['add', ...ids]); return true },
    submit() { assert.fail('upload must never send a prompt') }, setDraft() { assert.fail('must preserve text') } }
  const input = { attachmentIds: [], phase: 'plain' }
  const session = { openState: 'open', subagent: null, removed: false }
  const props = {
    t: name => name, sessionId: 'session', model: astra.model, inputActions,
    directory: { store: { getSnapshot: () => ({ current: astra }) } },
    useAccess: endpoint => ['session/prompt', 'fileUploads/upload'].includes(endpoint),
    useInput: selector => selector(input), useSession: selector => selector(session),
    getDraftService: () => service, close: () => calls.push(['close']),
  }
  const render = overrides => context.ui.AstraMedia({ ...props, ...overrides })
  return { ...context.ui, calls, errors, service, inputActions, render, input, session, picker }
}

test('media action is restricted to the active Astra route, not a catalog preview or another provider', () => {
  const { isAstraRoute } = fixture()
  for (const suffix of ['', '--ctx-500k', '--ctx-872k']) assert.ok(isAstraRoute({ ...astra, model: astra.model + suffix }))
  for (const model of ['gpt-6.2-astra', 'gpt-6.3-astra-preview', 'gpt-6.3-astra--ctx-999k', 'gpt-6.2-sol']) {
    assert.ok(!isAstraRoute({ ...astra, model }))
  }
  assert.ok(!isAstraRoute({ ...astra, provider: 'openai-codex' }))
  assert.match(source, /open && tab === 'gpt' && previewIsCurrent && selectedAccount\?\.configured && isAstraRoute\(state\.current\)/)
})

test('no attachment control without the optional registry, access or an open normal session', () => {
  const { service, mediaDraftService, session, render } = fixture()
  assert.equal(mediaDraftService({}), undefined)
  assert.equal(mediaDraftService({ get: () => { throw Error('missing service') } }), undefined)
  assert.equal(mediaDraftService({ get: () => ({ ...service, releaseDraftAttachments: undefined }) }), undefined)
  assert.equal(mediaDraftService({ get: key => key === 'conversation' && service }), service)
  assert.equal(render({ getDraftService: () => undefined }), null)
  for (const denied of ['fileUploads/upload', 'session/prompt']) assert.equal(render({ useAccess: endpoint => endpoint !== denied }), null)
  for (const patch of [{ removed: true }, { openState: 'closed' }, { subagent: {} }]) {
    assert.equal(render({ useSession: selector => selector({ ...session, ...patch }) }), null)
  }
})

test('explicit File reaches DSH by draft ID, preserves text and can be picked again after removal', () => {
  const { calls, render, picker, copy } = fixture()
  const [field, button, hint] = render().children
  assert.equal(button.props['aria-describedby'], hint.props.id)
  for (const locale of Object.values(copy)) assert.match(locale.mediaHint, /OpenAI/)
  assert.equal(field.props.type, 'file')
  assert.equal(field.props.accept, '.mp3,.wav,.ogg,.m4a,.mp4,.mov,.webm,.mkv')
  assert.equal(button.props.type, 'button')
  const node = picker.current = { files: [], click: () => calls.push(['pick']) }
  field.props.onChange({ currentTarget: node })
  assert.deepEqual(calls, [])
  for (let i = 0; i < 2; i++) {
    button.props.onClick()
    node.files = [file]; node.value = 'opaque'
    field.props.onChange({ currentTarget: node })
    assert.equal(node.value, '')
    assert.deepEqual(calls.splice(0), [['pick'], ['create', 'session', file, true], ['add', 'media'], ['close']])
  }
})

test('locked input, stale file dialog, switched model and duplicate media do not start an upload', () => {
  const { render, calls, input, service, errors, picker } = fixture()
  const node = picker.current = { files: [file] }
  for (const phase of ['claimed', 'sending', 'adjudicating', 'submitting']) {
    input.phase = phase
    assert.equal(render().children[1].props.disabled, true)
  }
  input.phase = 'plain'
  render({ disabled: true }).children[0].props.onChange({ currentTarget: node })
  render().children[0].props.onChange({ currentTarget: { files: [file] } })
  render({ directory: { store: { getSnapshot: () => ({ current: { ...astra, model: 'gpt-6.2-sol' } }) } } }).children[0].props.onChange({ currentTarget: node })
  service.resolveDraftAttachments = () => [{ kind: 'file', file }]
  input.attachmentIds = ['other']
  render().children[0].props.onChange({ currentTarget: node })
  assert.equal(errors.at(-1), 'mediaDuplicate')
  assert.deepEqual(calls, [])
})

test('reject invalid media before upload and release a draft if DSH rejects its insertion', () => {
  const { calls, addMediaDraft, service, inputActions } = fixture()
  const add = value => addMediaDraft(service, inputActions, 'session', [], value)
  for (const name of ['x.ogg.txt', 'x.wav', 'x.MOV']) assert.equal(add({ name, size: name.endsWith('.txt') ? 1 : 0 }), 'mediaInvalid')
  for (const [name, mib] of [['speech.ogg', 100], ['video.mp4', 512]]) assert.equal(add({ name, size: mib * 1024 ** 2 + 1 }), 'mediaSize')
  assert.deepEqual(calls, [])
  for (const refuse of [() => false, () => { throw Error('private') }]) {
    inputActions.addAttachments = refuse
    assert.equal(add(file), 'mediaFailed')
    assert.deepEqual(calls.splice(0), [['create', 'session', file, true], ['release', 'media']])
  }
})
