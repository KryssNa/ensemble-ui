import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir, readFile } from 'node:fs/promises'
import { server } from './serve.mjs'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = process.env.ROUTES_BASE || 'http://127.0.0.1:' + server.address().port + '/'
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
try {
  await mkdir('.qa/shots', { recursive: true })
  const page = await browser.newPage({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(10000)
  const at = selector => page.locator(selector)
  const go = async (path, expected = path) => {
    const response = await page.goto(base + path)
    assert.equal(response.status(), 200, path)
    assert.equal(page.url(), base + expected)
    const links = await page.locator('a[href],form[action],iframe[src]').evaluateAll(nodes =>
      nodes.map(node => node.href || node.action || node.src))
    for (const url of links) assert.doesNotMatch(new URL(url).pathname, /\.html$/i, url)
  }
  const pages = ['', 'catalog', 'patterns', 'layouts', 'agents']
  for (const path of pages) {
    await go(path)
    assert.equal(await at('.brand').evaluate(a => a.href), base)
    await go((path || 'index') + '.html?ref=old', path + '?ref=old')
  }
  await go('index.html?q=test#patterns', '?q=test#patterns')
  await at('[name=q]').fill('overlays')
  await page.keyboard.press('Enter')
  await page.waitForURL(base + 'catalog?q=overlays#components')
  assert.equal(await at('.entry:visible').count(), 4)
  await go('catalog.html?q=drop#Dropdown', 'catalog?q=drop#Dropdown')
  await at('#Dropdown .inspect').click()
  await at('#Dropdown [data-context=llm]').click()
  await at('#Dropdown [data-result=ok]').waitFor()
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /\/catalog#Dropdown/)
  await page.keyboard.press('Escape')
  await at('.nav-layouts').click()
  await at('[data-layout=inbox]').click()
  await page.waitForURL(base + 'layouts#inbox')
  await page.frameLocator('#frame').locator('.ens-inbox').waitFor()
  assert.equal(await at('#standalone').evaluate(a => a.href), base + 'layouts/inbox?dark')
  await page.screenshot({ path: '.qa/shots/clean-links.png' })
  await go('layouts/inbox.html?light', 'layouts/inbox?light')
  await at('.ens-inbox[data-theme=light]').waitFor()
  await go('patterns.html#52-isometric-mechanical-keycap', 'patterns#52-isometric-mechanical-keycap')
  await at('#source').click()
  await at('#code .files .ens-copy:enabled').waitFor()
  const file = '52-isometric-mechanical-keycap'
  assert.equal(await at('#download').evaluate(a => a.href), base + 'patterns/source/' + file)
  assert.equal(await at('#download').getAttribute('download'), file + '.html')
  assert.equal(await at('#snippet').textContent(), await readFile('docs/patterns/source/' + file + '.html', 'utf8'))
  const { entries } = JSON.parse(await readFile('docs/agents-index.json', 'utf8'))
  for (const { url } of entries) assert.doesNotMatch(new URL(url).pathname, /\.html$/)
  assert.deepEqual(errors, [])
  console.log('Clean links, legacy bookmarks, search, copied URLs, previews and downloads passed')
} finally {
  await browser.close()
  server.close()
}
