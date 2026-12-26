import { strict as assert } from 'node:assert'
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const root = resolve('docs')
const server = createServer(async (req, res) => {
  const path = resolve(root, '.' + new URL(req.url, 'http://localhost').pathname)
  if (!path.startsWith(root + sep)) return res.writeHead(404).end()
  try {
    const data = await readFile(path)
    const types = { html: 'text/html', js: 'text/javascript', woff2: 'font/woff2', webp: 'image/webp' }
    res.writeHead(200, {
      'Content-Type': types[path.split('.').pop()] || 'text/plain',
      'Access-Control-Allow-Origin': '*',
    })
    res.end(data)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = process.env.PATTERNS_BASE || 'http://127.0.0.1:' + server.address().port + '/'
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const issues = []
try {
  const p = await b.newPage({ permissions: ['clipboard-read', 'clipboard-write'] })
  await mkdir('.qa/shots', { recursive: true })
  const at = (s) => p.locator(s)
  p.setDefaultTimeout(9000)
  p.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text().slice(0, 160))
  })
  p.on('pageerror', (e) => issues.push(e.message.slice(0, 160)))
  const requests = []
  p.on('request', (r) => {
    const url = r.url()
    if (url.startsWith('http') && !url.startsWith(base)) issues.push(url.slice(0, 160))
    if (url.includes('/patterns/assets/')) requests.push(url)
  })
  await p.goto(base + 'patterns.html')
  await at('.pattern').first().waitFor()
  assert.equal(await at('.pattern').count(), 75)
  assert.equal(requests.length, 0)
  await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await at('#theme').click()
    for (const width of [320, 390, 768, 930, 1024, 1440]) {
      await p.setViewportSize({ width, height: 820 })
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
      assert.deepEqual(
        await p.evaluate(() =>
          [...document.querySelectorAll('a,button,input,select')]
            .filter((n) => n.offsetHeight && (n.offsetWidth < 44 || n.offsetHeight < 44))
            .map((n) => n.className),
        ),
        [],
      )
      if (width === 390 || width === 1440) {
        const axe = await p.evaluate(async () =>
          (
            await window.axe.run({
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
            })
          ).violations.map((v) => [v.id, v.nodes[0].target, v.nodes[0].failureSummary]),
        )
        if (axe.length) issues.push([theme, width, axe])
      }
    }
  }
  await at('#theme').click()
  await p.keyboard.press('/')
  await p.keyboard.type('butterfly')
  assert.equal(await at('.pattern:visible').count(), 1)
  await at('#search').fill('')
  await at('[data-filter=Spatial]').click()
  assert.equal(await at('.pattern:visible').count(), 13)
  await at('[data-filter=All]').click()
  await at('[data-file^="03-"]').click()
  const frame = p.frameLocator('#live iframe')
  await frame.locator('canvas').first().waitFor({ timeout: 18000 })
  assert.ok(requests.find((url) => url.endsWith('space.js')))
  await p.screenshot({ path: '.qa/shots/pattern-preview.png', animations: 'disabled' })
  await at('#next').click()
  await at('#name').getByText('Card sphere').waitFor()
  await at('#source').click()
  assert.equal(await at('#live iframe').count(), 0)
  await at('#code .ens-copy:enabled').click()
  await at('#code [data-result=ok]').waitFor()
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), await at('#snippet').textContent())
  await at('#file').selectOption('art.ts')
  await p.waitForFunction(() => document.querySelector('#snippet').textContent.includes('function art('))
  await p.setViewportSize({ width: 320, height: 640 })
  assert.equal(await at('#stage').evaluate((n) => n.scrollWidth > n.clientWidth), false)
  await p.screenshot({ path: '.qa/shots/pattern-source.png' })
  await p.keyboard.press('Escape')
  await at('#stage').waitFor({ state: 'hidden' })
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await at('#category').selectOption('Motion')
  await at('[data-file^="57-"]').click()
  await at('.poster-state button').waitFor()
  assert.equal(await at('#live iframe').count(), 0)
  await at('.poster-state button').click()
  await frame.locator('canvas').first().waitFor()
  await at('#close').click()
  await at('#live iframe').waitFor({ state: 'detached' })
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.goto(base + 'index.html')
  await at('[name=q]').fill('glass butterfly')
  await p.keyboard.press('Enter')
  await p.waitForURL(/patterns\.html#03-/)
  await at('#stage[open]').waitFor()
  assert.deepEqual(issues, [])
  console.log(
    '75 patterns, filters, responsive layout, axe, isolated previews, source, copy and deep links passed',
  )
} finally {
  await b.close()
  server.close()
}
