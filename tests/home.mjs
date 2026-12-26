import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
mkdirSync('.qa/shots', { recursive: true })
const b = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
const issues = []
try {
  const p = await b.newPage()
  const url = new URL('../docs/index.html', import.meta.url).href
  await p.context().setOffline(true)
  p.on('pageerror', (e) => issues.push(e.message))
  p.on('console', (e) => {
    if (['error', 'warning'].includes(e.type())) issues.push(e.text())
  })
  p.setDefaultTimeout(5000)
  const at = (s) => p.locator(s)
  await p.goto(url)
  await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await at('#theme').click()
    for (const [width, height] of [
      [320, 568],
      [375, 812],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width, height })
      await p.mouse.move(0, 0)
      await p.evaluate(() => {
        scrollTo(0, 0)
        document.activeElement.blur()
      })
      if ([320, 390, 1440].includes(width)) {
        await p.screenshot({ path: '.qa/shots/home-' + theme + '-' + width + '.png' })
        const runs = await p.evaluate(async () =>
          (
            await axe.run({
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
            })
          ).violations.map((x) => [x.id, x.nodes[0].target, x.nodes[0].failureSummary]),
        )
        if (runs.length) issues.push([theme, width, runs])
      }
      const layout = await p.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > innerWidth,
        small: [...document.querySelectorAll('button,input,a')]
          .filter((e) => e.offsetWidth && (e.offsetWidth < 44 || e.offsetHeight < 44))
          .map((e) => e.outerHTML.slice(0, 60)),
      }))
      if (layout.overflow || layout.small.length) issues.push([theme, width, layout])
    }
  }
  await p.setViewportSize({ width: 390, height: 844 })
  assert.ok(
    await p.evaluate(() => [...document.fonts].some((f) => f.family === 'Inter' && f.status === 'loaded')),
  )
  await at('[data-ens=popover]').click()
  await at('#display-options:popover-open').waitFor()
  await p.keyboard.press('Escape')
  await at('[data-ens=dropdown]').click()
  await at('[data-value=title]').click()
  assert.equal(await at('[data-ens-label]').innerText(), 'Title')
  await at('[data-ens=tooltip]').focus()
  await at('#bookmark-hint:popover-open').waitFor()
  await p.keyboard.press('Escape')
  await at('[data-ens=toast]').click()
  await at('.ens-toast').waitFor()
  await at('[name=q]').click()
  await p.keyboard.press('Escape')
  assert.equal(await at('.ens-matches').isVisible(), false)
  await at('[name=q]').blur()
  await p.keyboard.press('/')
  await p.keyboard.type('Overlays')
  assert.equal(await at('[role=option]:visible').count(), 4)
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/catalog.html#Dropdown')
  await at('#Dropdown [data-ens=dropdown]').click()
  await at('#Dropdown [data-value=title]').click()
  assert.equal(await at('#Dropdown [data-ens-label]').innerText(), 'Title')
  await p.goto(url)
  await at('.ens-shortcuts [href$="#tokens"]').click()
  await at('dialog#tokens[open]').waitFor()
  await p.keyboard.press('Escape')
  await at('.brand').click()
  await at('.ens-shortcuts [href$="#guide"]').click()
  await at('dialog#guide[open]').waitFor()
  await p.keyboard.press('Escape')
  await p.goto(url)
  await at('[name=q]').fill('no such component')
  await p.keyboard.press('Enter')
  await at('#none:visible').waitFor()
  await at('#clear').click()
  assert.equal(await at('.entry:visible').count(), 19)
  await at('.quick-start').click()
  await at('#guide[open]').waitFor()
  await p.goBack()
  await at('#guide').waitFor({ state: 'hidden' })
  await at('.quick-start').click()
  await at('#guide[open]').waitFor()
  await p.keyboard.press('Escape')
  assert.equal(await at('.quick-start').evaluate((el) => el === document.activeElement), true)
  assert.deepEqual(issues, [])
  console.log('Homepage responsive, axe, search, deep links, resources and navigation passed')
} finally {
  await b.close()
}
