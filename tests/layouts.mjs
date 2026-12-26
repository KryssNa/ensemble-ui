import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { server } from './serve.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const base = process.env.LAYOUTS_BASE || 'http://127.0.0.1:' + server.address().port + '/'
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  const p = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' })
  p.setDefaultTimeout(8000)
  const errors = []
  const at = s => p.locator(s)
  const frame = p.frameLocator('#frame')
  const changeWidth = width => p.setViewportSize({ width, height: 900 })
  p.on('pageerror', e => errors.push(e.message))
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 180)) })
  const copy = async (button, match) => {
    const width = (await button.boundingBox()).width
    await button.click()
    await button.locator('span:nth-child(2):visible').waitFor()
    assert.equal((await button.boundingBox()).width, width)
    const content = await p.evaluate(() => navigator.clipboard.readText())
    assert.match(content, match)
    return content
  }
  async function inspect(target, label) {
    const width = await target.evaluate(() => [document.documentElement.scrollWidth, innerWidth])
    if (width[0] > width[1]) errors.push([label, width])
    const issues = await target.evaluate(async () => (await axe.run({
      runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] },
      iframes: false,
    })).violations.map(v => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]))
    if (issues.length) errors.push([label, issues])
  }
  const axe = { path: require.resolve('axe-core/axe.min.js') }
  await p.goto(base + 'index.html')
  await at('[name=q]').fill('analytics')
  await p.keyboard.press('Enter')
  await p.waitForURL(/layouts\.html#analytics/)
  await p.addScriptTag(axe)
  for (const id of ['analytics','projects','inbox','customers']) {
    await changeWidth(1440)
    await at('[data-layout=' + id + ']').click()
    await frame.locator('.ens-' + id).waitFor()
    assert.equal(await at('#layout-code').isVisible(), false)
    const inner = p.frames()[1]
    await inner.addScriptTag(axe)
    for (const theme of ['dark','light']) {
      if ((await at('body').getAttribute('data-theme')) !== theme) await at('#theme').click()
      await frame.locator('.ens-' + id + '[data-theme=' + theme + ']').waitFor()
      for (const width of [1440, 768, 390, 320]) {
        await changeWidth(width)
        const label = [id, theme, width].join(' ')
        await inspect(inner, label)
        if (id === 'analytics') await inspect(p, 'page ' + label)
      }
    }
    await changeWidth(1440)
    assert.ok((await at('#standalone').getAttribute('href')).endsWith('/' + id + '.html?light'))
    const source = await readFile('docs/layouts/' + id + '.tsx', 'utf8')
    const text = await copy(at('[data-context=llm]'), /ensemble-ui\/react/)
    assert.ok(text.includes(source))
    assert.ok((await copy(at('[data-context=agent]'), /Run the project/)).includes(source))
    await at('#view-code').click()
    assert.equal(await copy(at('[data-source=layout-source]'), /export default/), source)
    assert.equal(await at('pre').evaluate(e => getComputedStyle(e, '::-webkit-scrollbar').width), '6px')
    await at('#view-preview').click()
    const button = (name) => frame.getByRole('button', { name, exact: true })
    if (id === 'analytics') {
      await frame.getByLabel('Date range').selectOption('7')
      await frame.getByRole('tab', {name:/Likes/}).click()
      const slider = frame.getByLabel('Inspect daily likes')
      await slider.press('ArrowLeft')
      assert.equal(await slider.inputValue(), '5')
      await at('[data-width="390"]').click()
      assert.equal(await inner.evaluate(() => innerWidth), 390)
      await at('#theme').click()
      assert.equal(await slider.inputValue(), '5')
      await at('[data-width=auto]').click()
    } else if (id === 'projects') {
      await button('Add task').click()
      await frame.getByLabel('Task title').fill('Check title')
      await button('Create task').click()
      await button('Move Check title to In progress').click()
      await frame.locator('[data-stage="1"] [data-task][aria-label="Check title"]').waitFor()
      await frame.getByLabel('Search tasks').fill('Check title')
      assert.equal(await frame.locator('[data-task]').count(), 1)
    } else if (id === 'inbox') {
      await changeWidth(390)
      await button('Unread').click()
      await frame.locator('.ens-mail-preview').filter({ hasText:'Leo Ortiz' }).click()
      await frame.locator('textarea').fill('Proof approved')
      await button('Reply').click()
      await frame.getByRole('log').getByText('Proof approved').waitFor()
      await button('Archive').click()
      await button('Archived').click()
      await frame.locator('.ens-mail-preview').filter({ hasText:'Leo Ortiz' }).click()
      await button('Restore').click()
    } else {
      await frame.locator('input[type=search]').fill('Noor')
      await frame.getByLabel('Select Noor Abbas').check()
      await button('Pause').click()
      await frame.locator('tbody').getByText('Paused').waitFor()
      await frame.getByLabel('Select Noor Abbas').check()
      await button('Activate').click()
      await frame.locator('tbody').getByText('Active').waitFor()
    }
  }
  await p.goto(base + 'agents.html')
  await p.addScriptTag(axe)
  for (const width of [1440,390,320]) {
    await changeWidth(width)
    await inspect(p,'agents ' + width)
  }
  for (const [key, filename] of [['llm','llms.txt'],['agent','AGENTS.md']]) {
    const text = await copy(at('[data-context=' + key + ']'), /Ensemble UI/)
    assert.equal(text, await readFile('docs/' + filename, 'utf8'))
  }
  assert.equal(JSON.parse(await copy(at('[data-source=config]'), /mcpServers/)).mcpServers['ensemble-ui'].command, 'npx')
  await changeWidth(1440)
  await p.goto(base + 'catalog.html#Popover')
  await at('#Popover .inspect').click()
  await copy(at('#Popover [data-context=llm]'), /<Popover/)
  await at('#Popover-choice-1').click()
  const html = await copy(at('#Popover [data-context=agent]'), /data-ens="popover"/)
  assert.doesNotMatch(html, /<Popover/)
  assert.match(html, /nonmodal/)
  await p.goto(base + 'patterns.html#01-cloth-card')
  await at('#source').click()
  const files = await copy(at('#code [data-context=agent]'), /01-cloth-card\.tsx/)
  assert.ok(files.includes(await readFile('docs/patterns/source/art.ts', 'utf8')))
  await p.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error('Denied') } })
  await at('#code [data-context=llm]').click()
  await at('#code textarea:visible').waitFor()
  assert.match(await at('#code textarea').inputValue(), /art\.ts/)
  assert.deepEqual(errors, [])
  console.log('Layouts, theme, widths, keyboard, clipboard, MCP configuration and axe passed')
} finally {
  await browser.close()
  server.close()
}
