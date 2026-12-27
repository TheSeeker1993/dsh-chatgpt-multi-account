import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

test('picker follows streaming layout shifts, avoids redundant placements and stops on close', () => {
  const source = readFileSync(new URL('../client/index.js', import.meta.url), 'utf8')
  const window = new EventTarget()
  const document = Object.assign(new EventTarget(), { documentElement: { clientWidth: 1024, clientHeight: 700 } })
  const node = {}, positions = []
  let box = { top: 350, bottom: 380, right: 650, left: 550, width: 100, height: 30 }, resize, callback, movement, disconnected = false
  const anchor = { getBoundingClientRect: () => ({ ...box }) }
  const start = source.indexOf('    function followTrigger(')
  const end = source.indexOf('    function UnifiedPicker(', start)
  assert.ok(start >= 0 && end > start)
  const follow = vm.runInNewContext(source.slice(start, end) + '\nfollowTrigger', {
    window, document, ResizeObserver: class {
      constructor(fn) { resize = fn }
      observe(target) { assert.ok(target === node || target === anchor) }
      disconnect() { disconnected = true }
    },
    IntersectionObserver: class {
      constructor(fn, options) { movement = this; this.notify = () => fn([], this); this.margin = options.rootMargin }
      observe(target) { assert.equal(target, anchor) }
      disconnect() { this.detached = true }
    },
    requestAnimationFrame(fn) { assert.equal(callback, undefined); callback = fn; return 42 },
    cancelAnimationFrame(id) { assert.equal(id, 42); callback = undefined },
  })
  const tick = () => { const next = callback; callback = undefined; next() }
  const stop = follow(anchor, node, pos => positions.push(pos))
  assert.equal(movement.margin, '-350px -374px -320px -550px')
  movement.notify()
  assert.equal(callback, undefined)
  assert.equal(positions.length, 1)
  const old = movement
  box = { ...box, top: 460, bottom: 490, right: 680, left: 580 }
  movement.notify(); movement.notify(); tick()
  assert.ok(old.detached)
  assert.deepEqual(positions[1], box)
  document.documentElement.clientWidth = 900; window.dispatchEvent(new Event('resize')); tick()
  resize(); document.dispatchEvent(new Event('scroll')); tick()
  assert.equal(positions.length, 4)
  resize()
  stop()
  assert.ok(disconnected && movement.detached)
  resize(); movement.notify(); window.dispatchEvent(new Event('resize')); document.dispatchEvent(new Event('scroll'))
  assert.equal(callback, undefined)
})
