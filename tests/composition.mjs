import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { server } from './serve.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
const base = process.env.LAYOUTS_BASE || 'http://127.0.0.1:' + server.address().port + '/'
try {
  const page = await browser.newPage({ viewport: { width:1440, height:1024 }, reducedMotion:'reduce' })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  const at = selector => page.locator(selector)
  const click = selector => at(selector).click()
  const frame = page.frameLocator('#frame')
  const button = name => frame.getByRole('button', { name, exact:true })
  const checkSize = async (width, height = 900) => {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'page overflows at ' + width)
  }
  const checkGrid = async (expected) => {
    const grid = frame.locator('[data-golden]:visible').first()
    await grid.waitFor()
    const actual = await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').map(parseFloat))
    assert.equal(actual.length, 2)
    assert.ok(Math.abs(actual[0] / actual[1] - expected) < .002, actual.join('/'))
  }
  const checkSvg = async id => {
    await at('#blueprint').evaluate(img => img.decode())
    const svg = await at('#wire-download').evaluate(async a => {
      const blob = await (await fetch(a.href)).text()
      const doc = new DOMParser().parseFromString(blob, 'image/svg+xml')
      return [
        doc.documentElement.localName, doc.querySelector('title')?.textContent,
        doc.querySelectorAll('script,image,foreignObject').length, doc.documentElement.getAttribute('width'), a.download,
      ]
    })
    assert.deepEqual(svg.slice(0,3), ['svg', id.charAt(0).toUpperCase() + id.slice(1) + ' wireframe', 0])
    assert.equal(svg[4], 'ensemble-' + id + '-' + svg[3] + '.svg')
  }
  const audit = async (context, id) => {
    await context.addScriptTag({ path:require.resolve('axe-core/axe.min.js') })
    const issues = await context.evaluate(async () => (await axe.run({
      runOnly: { type:'tag', values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] },
      iframes:false,
    })).violations.map(v => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]))
    if (issues.length) errors.push([id, issues])
  }
  await page.goto(base)
  await click('.ens-studies a[href*="guides"]')
  await page.waitForURL('**/layouts?guides=1#edition')
  await frame.locator('body[data-guides] .ens-edition').waitFor()
  await checkGrid(1.618)
  await button('Slide out').click()
  await button('Mint').click()
  await button('Add to bag').click()
  await frame.getByText(/In bag · Mint/).waitFor()
  await click('#compare')
  await frame.locator('body[data-equal]').waitFor()
  await checkGrid(1)
  await click('#compare')
  await frame.locator('body:not([data-equal])').waitFor()
  await checkGrid(1.618)
  await click('#view-mockup')
  await audit(page, '3D controls')
  await at('#turn').press('ArrowRight')
  assert.equal(await at('#angle').innerText(), '-19°')
  await click('#reset-turn')
  assert.equal(await at('#angle').innerText(), '-20°')
  for (const width of ['390','768','auto']) {
    await click('[data-width="' + width + '"]')
    assert.equal(await page.frames()[1].evaluate(() => innerWidth), Number(width) || 1180)
    assert.equal(await at('#compare').isVisible(), width !== '390')
    const display = await at('#frame').boundingBox()
    const area = await at('.ens-canvas').boundingBox()
    assert.ok(display.x > area.x && display.y > area.y && display.x + display.width < area.x + area.width &&
      display.y + display.height < area.y + area.height, JSON.stringify({ width, display, area }))
  }
  await button('Slide back').click()
  await click('#view-wireframe')
  await checkSvg('edition')
  const download = page.waitForEvent('download')
  await click('#wire-download')
  assert.ok((await download).suggestedFilename().endsWith('.svg'))
  await audit(page, 'wireframe controls')
  await click('#view-code')
  await click('#view-preview')
  await frame.getByText(/In bag · Mint/).waitFor()
  await button('Remove from bag').click()
  await frame.getByText('Bag empty').waitFor()
  for (const [id, ratio] of Object.entries({edition:1.618,journal:.618,analytics:1.618,inbox:.618,customers:null,projects:null})) {
    await checkSize(1440)
    await click('[data-layout=' + id + ']')
    await frame.locator('.ens-' + id).waitFor()
    assert.equal(await at('#golden').isVisible(), !!ratio)
    if (ratio) await checkGrid(ratio)
    if (id === 'journal') {
      await frame.locator('.ens-j-choices button').last().click()
      await frame.getByRole('heading', { name:'Night ferry' }).waitFor()
      await frame.locator('[aria-haspopup=dialog]').click()
      await frame.getByRole('dialog').waitFor()
      await page.keyboard.press('Escape')
      await frame.getByRole('dialog').waitFor({ state:'hidden' })
    }
    if (id === 'edition' || id === 'journal') {
      for (const theme of ['dark','light']) {
        if (await at('body').getAttribute('data-theme') !== theme) await click('#theme')
        await frame.locator('.ens-' + id + '[data-theme=' + theme + ']').waitFor()
        for (const width of [1440,768,390,320]) {
          await checkSize(width)
          const inner = page.frames()[1]
          assert.ok(await inner.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id + ' overflow ' + width)
          if ([1440,320].includes(width)) await audit(inner, id + theme + width)
        }
      }
    }
    await checkSize(1440)
    await click('#view-wireframe')
    await checkSvg(id)
    await checkSize(320)
    await checkSvg(id)
    await click('#view-mockup')
    await checkSize(390)
    await click('[data-width="390"]')
    await checkSize(320)
    await click('[data-width=auto]')
    await click('#view-preview')
  }
  await page.goto(base + 'layouts?view=wireframe#journal')
  await checkSvg('journal')
  await page.goto(base + 'layouts?view=mockup#edition')
  assert.equal(await at('#view-mockup').getAttribute('aria-pressed'), 'true')
  assert.equal(await at('[data-width="390"]').getAttribute('aria-pressed'), 'true')
  assert.deepEqual(errors, [])
  console.log('Passed golden and equal grids, Edition and Journal, six SVG exports, device rotation, theme, state and accessibility')
} finally {
  await browser.close()
  server.close()
}
