// Optional real-browser checks. See CONTRIBUTING.md for local setup.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdirSync } from 'node:fs'
import { examples, reactExample } from '../scripts/examples.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
const sizes = [
  [320, 568],
  [375, 812],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
]
const errors = []
const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })
const page = await context.newPage()
page.setDefaultTimeout(4000)
page.on('console', (msg) => {
  if (msg.type() === 'error' || msg.type() === 'warning') errors.push(msg.text())
})
page.on('pageerror', (error) => errors.push(error.message))
page.on('request', (request) => {
  if (!request.url().startsWith('file:')) errors.push(request.url())
})
const at = (selector) => page.locator(selector)
const press = (key) => page.keyboard.press(key)
const shot = (name) => page.screenshot({ path: '.qa/shots/' + name + '.png', animations: 'disabled' })
const focused = (node) => node.evaluate((el) => document.activeElement === el)
async function layout(label) {
  const issues = await page.evaluate(() => {
    const problems = []
    if (document.documentElement.scrollWidth > innerWidth) problems.push('page overflow')
    const all = (selector) =>
      [...document.querySelectorAll(selector)].filter((el) => el.getClientRects().length)
    for (const el of all(
      '.entry,.sample,.preview,.ens-panel,.ens-dialog,pre,.caption,.filters,.mast,.ens-btn,.ens-tab,.ens-row,.ens-stack',
    )) {
      if (el.scrollWidth > el.clientWidth + 1) problems.push('overflow ' + (el.id || el.className))
    }
    for (const el of all('button,a,summary,input,select')) {
      if (el.offsetWidth < 44 || el.offsetHeight < 44)
        problems.push('small ' + (el.id || el.outerHTML.slice(0, 80)))
    }
    for (const root of all('.grid,.filters,.groups,.mast,nav,.ens-row,.ens-tabs,.caption,.tools')) {
      const rects = [...root.children]
        .filter((el) => el.getClientRects().length)
        .map((el) => el.getBoundingClientRect())
      rects.forEach((a, i) =>
        rects.slice(i + 1).forEach((b) => {
          if (
            Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1 &&
            Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1
          )
            problems.push('overlap ' + root.className)
        }),
      )
    }
    return problems
  })
  assert.deepEqual(issues, [], label + ' ' + issues.join(', '))
}
async function accessibility(label) {
  const problems = await page.evaluate(async () => {
    const { violations } = await window.axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return violations.map((v) => [
      v.id,
      v.nodes.map((n) => n.target.join(' ')).slice(0, 4),
      v.nodes[0].failureSummary,
    ])
  })
  if (problems.length) errors.push([label, problems])
}
try {
  console.log('Chrome', browser.version())
  mkdirSync('.qa/shots', { recursive: true })
  await context.setOffline(true)
  await page.goto(new URL('../docs/catalog.html', import.meta.url).href)
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  assert.equal(await at('.entry').count(), 19)
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await at('#theme').click()
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      await page.mouse.move(1, 1)
      await page.evaluate(() => document.activeElement.blur())
      await page.evaluate(() => window.scrollTo(0, 0))
      await layout(theme + ' ' + width)
      if ([320, 390, 1440].includes(width)) {
        await shot(theme + '-' + width)
        await accessibility(theme + ' ' + width)
      }
      const btn = at('#Tabs .inspect')
      await btn.click()
      await at('#Tabs-docs[open]').waitFor()
      await layout('inspector ' + width)
      await press('Escape')
      await at('#Tabs > .preview').waitFor()
      assert.ok(await focused(btn))
      console.log(theme, width, height, 'ok')
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await at('#theme').click()
  await at('#Dropdown [data-ens=dropdown]').click()
  await at('#Dropdown [data-value=title]').click()
  await at('[data-filter=Overlays]').click()
  await at('[data-view=list]').click()
  assert.equal(await at('.list .entry:visible').count(), 4)
  assert.equal(await at('#Dropdown [data-ens-label]').innerText(), 'Title')
  await at('[data-filter=All]').click()
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await layout('list ' + width)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await at('#Dropdown .inspect').click()
  await at('#Dropdown-docs[open]').waitFor()
  await press('Escape')
  await at('#Dropdown > .preview').waitFor()
  await at('[data-view=grid]').click()
  assert.equal(await at('#Dropdown [data-ens-label]').innerText(), 'Title')
  await at('#Dropdown [data-ens=dropdown]').click()
  await at('#Dropdown [data-value=new]').click()
  await press('/')
  assert.ok(await focused(at('#search')))
  await page.keyboard.type('trackcard')
  assert.equal(await at('.entry:visible').count(), 1)
  await at('[data-filter=Inputs]').click()
  assert.ok(await at('#none').isVisible())
  await at('#clear').click()
  for (const group of ['Overlays', 'Actions', 'Media', 'Inputs', 'Feedback', 'Navigation', 'All']) {
    await at('[data-filter=' + group + ']').click()
    assert.equal(
      await at('.entry:visible').count(),
      examples.filter((e) => group === 'All' || e.group === group).length,
    )
  }
  for (const e of examples) {
    const card = at('#' + e.name)
    await card.locator('.inspect').click()
    const doc = card.locator('.reference')
    assert.equal(await doc.locator('code').first().textContent(), reactExample(e))
    assert.equal(await doc.locator('code').last().textContent(), e.markup)
    await doc.locator('[role=tablist][aria-label=Implementation] button').first().focus()
    await press('ArrowRight')
    assert.ok(await doc.locator('code').last().isVisible())
    await press('End')
    assert.ok(await doc.locator('.props').isVisible())
    await press('Home')
    if (e.name === 'TrackCard') {
      await shot('inspector')
      await accessibility('inspector')
      const copy = doc.locator('.snippet .ens-copy:visible')
      await copy.click()
      await doc.locator('[data-result=ok]').waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), reactExample(e))
    }
    await press('Escape')
    await card.locator(':scope > .preview').waitFor()
  }
  await at('#theme').click()
  const btn = at('#CopyButton .sample button')
  const size = () => btn.evaluate((el) => [el.offsetWidth, el.offsetHeight])
  const before = await size()
  await btn.click()
  await at('#CopyButton .sample [data-result=ok]').waitFor()
  assert.deepEqual(await size(), before)
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'North window')
  assert.ok(await btn.locator('span').nth(1).isVisible())
  assert.equal(
    await btn
      .locator('span')
      .nth(1)
      .evaluate((el) => getComputedStyle(el).color),
    'rgb(6, 114, 65)',
  )
  await shot('clipboard')
  await btn.click()
  await page.waitForFunction(
    () => !document.querySelector('#CopyButton .sample :is([data-result],[aria-busy=true])'),
  )
  assert.deepEqual(await size(), before)
  assert.ok(await btn.locator('span').first().isVisible())
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('Denied')) },
      configurable: true,
    })
  })
  await btn.click()
  await at('#CopyButton .sample [data-result=error]').waitFor()
  assert.equal(await page.evaluate(() => getSelection().toString()), 'North window')
  assert.deepEqual(await size(), before)
  await at('#CopyButton .inspect').click()
  await at('#CopyButton .snippet .ens-copy:visible').click()
  assert.ok((await at('#CopyButton .hint:visible').textContent()).includes('selected'))
  // A delayed denial must not select a hidden code panel over a new selection.
  await page.evaluate(() => {
    navigator.clipboard.writeText = () =>
      new Promise((_, reject) => {
        window.denyCopy = reject
      })
  })
  await at('#CopyButton .snippet .ens-copy:visible').click()
  await at('#CopyButton .reference [role=tab]').nth(1).click()
  await page.evaluate(() => {
    const selection = getSelection()
    selection.selectAllChildren(document.getElementById('CopyButton-html'))
    window.denyCopy(new Error('Denied'))
  })
  await page.evaluate(() => {
    delete navigator.clipboard
  })
  assert.equal(
    await page.evaluate(() => getSelection().toString()),
    await at('#CopyButton-html').textContent(),
  )
  await press('Escape')
  await page.setViewportSize({ width: 320, height: 568 })
  await at('#category').selectOption('Media')
  assert.equal(await at('.entry:visible').count(), 1)
  await at('#category').selectOption('All')
  for (const id of ['guide', 'tokens']) {
    await at('[aria-controls=' + id + ']').click()
    await layout(id)
    if (id === 'tokens') {
      await at('#find-token').fill('--ens-bg')
      assert.equal(await at('.token:visible').count(), 1)
      const copy = at('.token:visible button')
      await copy.click()
      await at('.token button[data-result="ok"]').waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'var(--ens-bg)')
      await at('#find-token').fill('nonexistent-token')
      await at('#token-empty:visible').waitFor()
      await at('#find-token').fill('')
    }
    await at('#' + id + ' .close').click()
  }
  await exerciseControls(page)
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
  await at('#Switch input').focus()
  await press('Space')
  assert.equal(await at('#Switch input').isChecked(), false)
  assert.equal(await at('#Switch input').evaluate((e) => getComputedStyle(e, '::after').display), 'none')
  await at('#Dialog .sample > button').click()
  assert.equal(
    await at('#Dialog .sample dialog').evaluate((e) => getComputedStyle(e).animationName),
    'ens-fade',
  )
  await press('Escape')
  assert.deepEqual(errors, [])
  console.log('Passed offline layout, accessibility, API, examples, filters, copy, keyboard and motion')
} finally {
  await browser.close()
}

async function exerciseControls(page) {
  const component = (name, selector) => page.locator('#' + name + ' .sample ' + selector)
  const focus = async (node) =>
    assert.ok(await node.evaluate((e) => e === document.activeElement), node.toString())
  const key = (k) => page.keyboard.press(k)
  const primary = component('Button', 'button').first()
  await primary.hover()
  await page.mouse.down()
  assert.ok(await primary.evaluate((e) => e.matches(':active')))
  await page.mouse.up()
  assert.equal(await primary.innerText(), 'Saved')
  assert.ok(await component('Button', 'button').last().isDisabled())
  const like = component('LikeButton', '.ens-like')
  await like.focus()
  await key('Space')
  assert.equal(await like.getAttribute('aria-pressed'), 'true')
  assert.equal(await component('TrackCard', '.ens-like').getAttribute('aria-pressed'), 'false')
  for (let i = 0; i < 6; i++) await key('Enter')
  assert.equal(await like.getAttribute('aria-pressed'), 'true')
  await component('TrackCard', '.ens-like').click()
  assert.equal(await component('TrackCard', '.ens-like').getAttribute('aria-pressed'), 'true')
  const field = component('Field', 'input')
  await field.fill('long'.repeat(60))
  assert.equal((await field.inputValue()).length, 240)
  const sw = component('Switch', 'input')
  await sw.focus()
  await key('Space')
  assert.equal(await sw.isChecked(), false)
  await sw.click()
  assert.equal(await sw.isChecked(), true)
  const tabs = component('Tabs', '[role=tab]')
  await tabs.first().focus()
  for (const [k, i] of [
    ['End', 1],
    ['ArrowRight', 0],
    ['ArrowLeft', 1],
    ['Home', 0],
  ]) {
    await key(k)
    await focus(tabs.nth(i))
    assert.equal(await tabs.nth(i).getAttribute('aria-selected'), 'true')
    assert.equal(await component('Tabs', '[role=tabpanel]:visible').count(), 1)
  }
  await key('Tab')
  await focus(component('Tabs', '[role=tabpanel]:visible'))
  const faq = component('FAQ', 'summary')
  await faq.first().focus()
  await key('ArrowUp')
  await focus(faq.last())
  await key('Enter')
  assert.equal(await component('FAQ', 'details[open]').count(), 1)
  await key('ArrowDown')
  await focus(faq.first())
  await key('End')
  await focus(faq.last())
  await key('Home')
  await focus(faq.first())
  const open = component('Dialog', 'button').first()
  await open.focus()
  await key('Enter')
  await component('Dialog', 'dialog[open]').waitFor()
  await key('Escape')
  await focus(open)
  await open.click()
  await component('Dialog', 'dialog button').click()
  await focus(open)
  const row = component('UndoRow', '.ens-undo')
  const baseHeight = await row.evaluate((n) => n.offsetHeight)
  const remove = component('UndoRow', 'button').first()
  const undo = component('UndoRow', 'button').last()
  for (let i = 0; i < 3; i++) {
    await remove.focus()
    await key('Enter')
    await focus(undo)
    assert.ok(await component('UndoRow', '.ens-fold').evaluate((n) => n.inert))
    assert.equal(await row.evaluate((n) => n.offsetHeight), baseHeight)
    await key('Enter')
    await focus(remove)
  }
  assert.ok(await component('EmptyState', '.ens-empty').isVisible())
  assert.equal(await component('Notice', '[role=alert]').count(), 1)
  assert.equal(await component('Status', '[role=status]').innerText(), 'Synced')
  assert.equal(await component('Progress', 'progress').evaluate((n) => n.value), 64)
  assert.equal(await component('Skeleton', '[aria-busy=true]').count(), 1)
}
