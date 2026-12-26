import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { nextIndex, timeLabel, copyText, copyFeedback, mount } from 'ensemble-ui'
import { examples, reactExample } from '../scripts/examples.mjs'
const file = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const html = file('docs/catalog.html')

test('wraps enabled tab or disclosure positions and ignores unrelated keys', () => {
  for (const key of ['ArrowUp', 'ArrowLeft', 'End']) assert.equal(nextIndex(0, 4, key), 3)
  for (const key of ['ArrowDown', 'ArrowRight', 'Home']) assert.equal(nextIndex(3, 4, key), 0)
  assert.equal(nextIndex(0, 1, 'ArrowRight'), 0)
  assert.equal(nextIndex(0, 0, 'Home'), -1)
  assert.equal(nextIndex(0, 3, 'Tab'), -1)
})
test('formats elapsed seconds and rejects unknown durations', () => {
  assert.deepEqual([0, 3.99, 60, 61.6, 3600, -1, Infinity, NaN].map(timeLabel), [
    '0:00',
    '0:03',
    '1:00',
    '1:01',
    '60:00',
    '–:––',
    '–:––',
    '–:––',
  ])
})
test('unavailable, synchronous failure and denied clipboard writes are failures', async () => {
  for (const api of [
    null,
    {},
    {
      writeText() {
        throw Error()
      },
    },
    {
      writeText: async () => {
        throw Error()
      },
    },
  ])
    assert.equal(await copyText('x', api), false)
  let written
  assert.equal(
    await copyText('ok', {
      writeText: async (value) => {
        written = value
      },
    }),
    true,
  )
  assert.equal(written, 'ok')
})
test('only the pressed copy button reports success after the write, with no stale reset', async (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  t.after(() =>
    original ? Object.defineProperty(globalThis, 'navigator', original) : delete globalThis.navigator,
  )
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let complete,
    calls = 0,
    failed
  const api = {
    writeText: () => {
      calls++
      return new Promise((resolve) => {
        complete = resolve
      })
    },
  }
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: api } })
  const btn = () => ({
    dataset: {},
    setAttribute(k, v) {
      this[k] = v
    },
    removeAttribute(k) {
      delete this[k]
    },
  })
  const a = btn(),
    b = btn()
  const first = copyFeedback(a, 'a')
  await copyFeedback(a, 'a')
  assert.equal(a.dataset.result, undefined)
  assert.equal(a['aria-busy'], 'true')
  assert.equal(calls, 1)
  complete()
  await first
  assert.equal(a.dataset.result, 'ok')
  assert.equal(b.dataset.result, undefined)
  t.mock.timers.tick(900)
  api.writeText = async () => {
    throw Error('denied')
  }
  await copyFeedback(a, 'b', (value) => {
    failed = value
  })
  assert.equal(failed, 'b')
  assert.equal(a.dataset.result, 'error')
  t.mock.timers.tick(800)
  assert.equal(a.dataset.result, 'error')
  t.mock.timers.tick(2800)
  assert.equal(a.dataset.result, undefined)
})
function fixture() {
  const events = new Map(),
    nodes = new Map()
  const root = {
    contains: (node) => !!node && node.ownerDocument === root,
    addEventListener: (k, v) => events.set(k, v),
    removeEventListener: (k) => events.delete(k),
    getElementById: (id) => nodes.get(id),
  }
  const unmount = mount(root)
  function node(id, ens, attrs = {}) {
    const n = {
      id,
      ownerDocument: root,
      dataset: { ens },
      attrs,
      closest: (q) => (q === '[hidden],[inert]' ? null : q === '[role="tablist"]' ? n.group : n),
      getAttribute: (k) => attrs[k],
      setAttribute: (k, v) => {
        attrs[k] = v
      },
      focus() {
        root.active = this
      },
      dispatchEvent(e) {
        this.event = e
      },
    }
    nodes.set(id, n)
    return n
  }
  const click = (target) => events.get('click')({ target })
  return { root, events, unmount, node, click }
}
test('one binding can be disposed, and a local like emits its new state', () => {
  const { root, unmount, node, events, click } = fixture()
  assert.equal(mount(root), unmount)
  const heart = node('heart', 'like', { 'aria-pressed': 'false' })
  click(heart)
  assert.equal(heart.event.detail.active, true)
  assert.equal(heart.attrs['aria-pressed'], 'true')
  click(heart)
  assert.equal(heart.attrs['aria-pressed'], 'false')
  unmount()
  assert.equal(events.size, 0)
})
test('arrow keys activate the correct panel and retain one tab stop', () => {
  const { root, events, node } = fixture()
  const tabs = ['a', 'b'].map((id) => node(id, 'tab', { 'aria-controls': id + '-panel' }))
  const panels = tabs.map((tab) =>
    node(tab.id + '-panel', '', { 'aria-labelledby': tab.id, role: 'tabpanel' }),
  )
  const group = node('group')
  group.querySelectorAll = () => tabs
  for (const tab of tabs) tab.group = group
  events.get('keydown')({ target: tabs[0], key: 'ArrowRight', preventDefault() {} })
  assert.equal(root.active, tabs[1])
  assert.deepEqual(
    tabs.map((t) => t.tabIndex),
    [-1, 0],
  )
  assert.deepEqual(
    tabs.map((t) => t.attrs['aria-selected']),
    ['false', 'true'],
  )
  assert.deepEqual(
    panels.map((p) => p.hidden),
    [true, false],
  )
})
test('remove transfers focus to undo, and undo restores the row and focus', () => {
  const { node, click, root } = fixture()
  const row = node('row'),
    remove = node('remove', 'remove', { 'aria-controls': 'row' }),
    undo = node('undo', 'undo', { 'aria-controls': 'row' })
  row.classList = { contains: (v) => v === 'ens-fold' }
  row.querySelector = () => remove
  remove.dataset.undo = undo.dataset.undo = 'undo'
  click(remove)
  assert.equal(root.active, undo)
  assert.equal(row.inert, true)
  click(undo)
  assert.equal(root.active, remove)
  assert.equal(row.inert, false)
  assert.equal(undo.hidden, true)
})
test('native modal trigger opens its own closed dialog once', () => {
  const { node, click } = fixture()
  const dialog = node('details'),
    trigger = node('open', 'open', { 'aria-controls': 'details' })
  let calls = 0
  Object.assign(dialog, {
    tagName: 'DIALOG',
    showModal() {
      this.open = true
      calls++
    },
  })
  click(trigger)
  click(trigger)
  assert.equal(calls, 1)
})
test('catalog has one example per public React component and matching declarations', () => {
  const api = (path) =>
    [...file(path).matchAll(/^export (?:async )?function (\w+)/gm)].map((m) => m[1]).sort()
  const expected = ['Theme', ...examples.map((x) => x.name)].sort()
  assert.equal(new Set(expected).size, 20)
  assert.deepEqual(api('src/react.js'), expected)
  assert.deepEqual(api('src/react.d.ts'), expected)
  assert.deepEqual(api('src/kit.js'), api('src/kit.d.ts'))
  for (const example of examples) {
    assert.ok(reactExample(example).includes('import { Theme, ' + example.name))
    assert.ok(html.includes(example.markup))
    assert.ok(html.includes('id="' + example.name + '-react"'))
  }
})
test('catalog script parses and all ID references resolve to unique targets', () => {
  new Script(html.split('<script>')[1].split('</script>')[0])
  const actual = html.replace(
    /<pre[\s\S]*?<\/pre>/g,
    (match) => match.split('>')[0] + '>' + (match.match(/<code id="[^"]+">/)?.[0] || ''),
  )
  const ids = [...actual.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  assert.equal(ids.length, new Set(ids).size)
  for (const m of actual.matchAll(
    /\s(?:aria-controls|aria-labelledby|aria-describedby|data-undo|data-source)="([^"]+)"/g,
  ))
    assert.ok(ids.includes(m[1]), m[1])
  const icon = actual.match(/<link rel="icon" href="data:image\/svg\+xml,([^"]+)">/)
  assert.ok(icon)
  const svg = decodeURIComponent(icon[1])
  assert.match(svg, /^<svg .*<path .*<\/svg>$/)
  assert.doesNotMatch(svg, /<script|href=|url\(/i)
  assert.doesNotMatch(actual.replace(icon[0], ''), /<(?:script|link|img|audio|iframe)\b[^>]*\b(?:href|src)=/i)
})
test('motion and theme rules stay scoped and the upstream notice ships', () => {
  const css = file('src/style.css')
    .replace("@import './scrollbars.css';", file('src/scrollbars.css'))
    .replace("@import './overlays.css';", file('src/overlays.css'))
  assert.match(css, /prefers-reduced-motion:\s*reduce/)
  assert.match(css, /data-theme="light"/)
  assert.doesNotMatch(css, /transition:\s*all\b|@import\b|url\(/i)
  assert.match(file('THIRD_PARTY.md'), /Copyright \(c\) 2026 Cue/)
  assert.ok(html.includes('Copyright (c) 2026 Cue'))
})
test('all public examples import the current package and bind to the live namespace', () => {
  const pkg = JSON.parse(file('package.json'))
  assert.equal(pkg.name, 'ensemble-ui')
  assert.match(html, /<title>Ensemble UI · Component catalog<\/title>/)
  for (const example of examples) {
    const sample = reactExample(example)
    assert.ok(sample.includes("from '" + pkg.name + "/react'"))
    assert.ok(sample.includes("import '" + pkg.name + "/style.css'"))
  }
  assert.ok(html.includes('class="ens" data-theme="dark"'))
  assert.ok(html.includes('data-ens="copy"'))
  assert.ok(html.includes('dataset.ens'))
})

test('cancelling a pending clipboard write clears busy and blocks late feedback', async (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  t.after(() =>
    original ? Object.defineProperty(globalThis, 'navigator', original) : delete globalThis.navigator,
  )
  let reject
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      clipboard: {
        writeText: () =>
          new Promise((_, fail) => {
            reject = fail
          }),
      },
    },
  })
  const signal = new AbortController()
  const btn = {
    dataset: {},
    setAttribute(k, v) {
      this[k] = v
    },
    removeAttribute(k) {
      delete this[k]
    },
  }
  const pending = copyFeedback(btn, 'sample', () => assert.fail('stale error'), signal.signal)
  signal.abort()
  assert.equal(btn['aria-busy'], undefined)
  reject(new Error('denied'))
  await pending
  assert.equal(btn.dataset.result, undefined)
})

test('an old disposer cannot detach a later mount', () => {
  const { root, unmount, events } = fixture()
  unmount()
  const next = mount(root)
  unmount()
  assert.equal(mount(root), next)
  assert.equal(events.size, 2)
  next()
  assert.equal(events.size, 0)
})

test('a click handled by a disposed child does not toggle again at its parent', () => {
  const { root, events, node } = fixture()
  const buttons = new Map()
  const child = {
    contains: (n) => n.parentNode === child,
    parentNode: root,
    addEventListener: (k, fn) => buttons.set(k, fn),
    removeEventListener: (k) => buttons.delete(k),
  }
  const release = mount(child)
  const like = node('local', 'like', { 'aria-pressed': 'false' })
  like.parentNode = child
  like.dispatchEvent = () => release()
  const event = { target: like }
  buttons.get('click')(event)
  events.get('click')(event)
  assert.equal(like.attrs['aria-pressed'], 'true')
})

test('a tab never changes the selection of a group outside the mount', () => {
  const { node, click } = fixture()
  const tab = node('mounted', 'tab', { 'aria-selected': 'false' })
  tab.group = {
    querySelectorAll() {
      assert.fail('outside root')
    },
  }
  click(tab)
  assert.equal(tab.attrs['aria-selected'], 'false')
})

test('every catalog reference documents props, semantics and both examples', () => {
  for (const { name } of examples) {
    const doc = html.split('id="' + name + '-docs"')[1].split('</dialog>')[0]
    for (const token of ['Props and states', 'Usage and accessibility', name + '-react', name + '-html'])
      assert.ok(doc.includes(token), token)
  }
})

test('catalog bundles the native entry and overlays into a complete offline setup', () => {
  const native = html.split('<code id="base-js">')[1].split('</code>')[0]
  const styles = html.split('<code id="base-css">')[1].split('</code>')[0]
  assert.ok(native.includes('function mountOverlays('))
  assert.ok(native.includes('export function mount('))
  assert.doesNotMatch(native, /^import /m)
  assert.ok(styles.includes('.ens-popover'))
  assert.doesNotMatch(styles, /@import/)
})
