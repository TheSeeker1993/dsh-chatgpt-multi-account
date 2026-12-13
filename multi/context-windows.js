// DSH resolves context metadata *before* it supplies a session ID. An exact
// local route keeps compaction and per-chat selection in sync without changing
// the Codex model name, output limit, or the shared native provider catalog.
const windows = [272000, 500000, 872000]
const largerDefaults = new Set(['gpt-6.2-sol', 'gpt-6.1-sol', 'gpt-6.1-terra'])

export function contextRoutes(ids) {
  const byId = new Map(), byModel = new Map()
  for (const model of ids) {
    if (model === 'gpt-5.5') continue
    const standard = largerDefaults.has(model) ? 500000 : 272000
    const variants = windows.filter(size => size !== standard).map(size => {
      const id = `${model}--ctx-${size / 1000}k`
      const route = Object.freeze({ id, model, size })
      byId.set(id, route)
      return route
    })
    byModel.set(model, variants)
  }
  return {
    get: id => byId.get(id),
    base: id => byId.get(id)?.model ?? id,
    list: descriptor => [descriptor, ...(byModel.get(descriptor.id) ?? []).map(route => contextDescriptor(descriptor, route))],
  }
}

export function contextDescriptor(base, route) {
  if (!route) return base
  return { ...base, id: route.id, name: `${base.name ?? base.id} · ${route.size / 1000}K`,
    context: { ...base.context, contextWindow: route.size } }
}

export function contextProfiles(profiles, route) {
  const profile = profiles.get('openai-codex')
  const native = profile.piProvider
  const models = Object.freeze(native.getModels().map(model => model.id === route.model
    ? Object.freeze({ ...model, contextWindow: route.size }) : model))
  const piProvider = Object.freeze({ ...native, getModels: () => models })
  return new Map(profiles).set('openai-codex', Object.freeze({ ...profile, piProvider }))
}
