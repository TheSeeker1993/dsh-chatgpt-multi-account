// Real Cordis from DSH_INSTALL_DIR, isolated browser module and synthetic RPCs.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import vm from 'node:vm'

const runtime = createRequire(join(process.env.DSH_INSTALL_DIR, 'package.json'))
const { Context, Service } = runtime('@deepseek-ai/cordis')
const version = runtime('./package.json').version
const prefix = /^0\.[23]\./.test(version) ? 'remote.' : 'remote:'
const root = new Context()
const react = { createContext() { return {} }, createElement(type, props) { return { type, props } } }
const reads = [], registrations = [], commands = []
let plugin
vm.runInNewContext(readFileSync(new URL('../client/index.js', import.meta.url), 'utf8'), {
  AbortController, EventTarget, setTimeout, clearTimeout,
  async fetch(path) { reads.push(path); return Response.json({ accounts: [] }) },
  window: { __ModuleLoader__: { load(entry) { plugin = entry.factory(() => react) } } },
})
new Service(root, 'remote')
root.provide('slots', {
  inject(name, register) { register() },
  register({ name }, render) { registrations.push({ name, render }) },
})
root.provide('locale', { register() { return () => {} }, bind() { return key => key } })
root.provide('modelDirectories', { directoryFor: id => ({ id }) })
root.provide('commandUi', { register(command) { commands.push(command); return () => commands.pop() } })
const flush = () => new Promise(resolve => setImmediate(resolve))
const fiber = root.plugin(plugin)
await fiber.await()
await flush()
assert.deepEqual(registrations.map(r => r.name), ['conversation.input.model'])
const picker = registrations[0].render({ sessionId: 'test' }).props
assert.equal(picker.directory.id, 'test')
const { teams } = picker
assert.equal(teams.read(), null)
const { TeamService } = runtime('@deepseek-ai/dsh-agent-team')
const liveDefault = typeof TeamService.Config({}).defaultEnabled?.get === 'function'
assert.equal(liveDefault, prefix === 'remote:')
const writes = [], changes = [], events = []
const leader = { session: { append(type, data) { events.push([type, data]); enabled = data.enabled } } }
let enabled = false, flushes = 0
// Keep the host implementation of setEnabled and its root/flush checks.
// Only the session journal, its projection and the RPC transport are synthetic.
const host = Object.assign(Object.create(TeamService.prototype), {
  ctx: { subagents: { rootOf: () => leader }, sessions: { flush(session) { assert.equal(session, leader.session); flushes++ } } },
  projection: { stateOf: () => ({ enabled }) },
})
await assert.rejects(host.setEnabled({ session: {} }, true), { code: 'TEAM_LEAD_REQUIRED' })
assert.equal(events.length, 0)
const unsubscribe = teams.subscribe(() => changes.push(teams.read() !== null))
const detachTeam = root.provide(prefix + 'agentTeams', { async setEnabled(id, enabled) {
  assert.equal(id, 'test'); writes.push([id, enabled]); await host.setEnabled(leader, enabled); return { ok: true }
} })
await flush()
assert.deepEqual(changes, [true], 'Cordis aliases must not duplicate the RPC')
const service = teams.read()
const detachForm = root.provide('configForms', { get(ns) {
  assert.equal(ns, 'agent-team')
  return { getSnapshot: () => ({ status: 'ready' }), subscribe() {}, mutate() { assert.fail('No implicit writes') } }
} })
await flush()
assert.equal(teams.read().form?.getSnapshot().status, liveDefault ? 'ready' : undefined)
assert.equal(writes.length, 0)
assert.ok((await service.rpc('test', true)).ok)
assert.ok((await service.rpc('test', false)).ok)
assert.deepEqual(writes, [['test', true], ['test', false]])
assert.deepEqual(events, [['team/mode', { enabled: true }], ['team/mode', { enabled: false }]])
assert.equal(flushes, 2)
detachForm(); await flush()
assert.equal(teams.read().form, undefined)
detachTeam(); await flush()
assert.equal(teams.read(), null)
assert.throws(() => service.rpc('test', false), /TEAM_UNAVAILABLE/)
unsubscribe()
assert.equal(commands.length, 1)
root.provide(prefix + 'settings', { describe: () => 'settings' })
await flush()
assert.deepEqual(registrations.map(r => r.name), ['conversation.input.model', 'settings.section'])
const { remote } = registrations[1].render().props
assert.equal(await remote.settings.describe(), 'settings')
assert.equal(remote.web.listProviders(), undefined)
const detach = root.provide(prefix + 'web', { listProviders: () => 'web' })
await flush()
assert.equal(remote.web.listProviders(), 'web')
detach()
await flush()
assert.equal(remote.web.listProviders(), undefined)
assert.deepEqual(reads, ['api/chatgpt-accounts'])
await fiber.dispose()
assert.equal(commands.length, 0)
console.log(`DSH ${version}: picker, Team RPC/defaults, settings, optional Web RPC and command lifecycle passed on real Cordis.`)
