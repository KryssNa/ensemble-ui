// Exercise the shipped, offline catalog with the same browser setup as browser.mjs.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true })
page.setDefaultTimeout(4000)
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
const sample = (name) => page.locator('#' + name + ' .sample')
const press = (key) => page.keyboard.press(key)
const focused = async (node) => assert.ok(await node.evaluate((el) => el === document.activeElement))
const hidden = (node) => node.waitFor({ state: 'hidden' })

async function inView(panel) {
  await panel.waitFor()
  await panel.evaluate(
    (el) =>
      new Promise((resolve) =>
        requestAnimationFrame(() => {
          requestAnimationFrame(resolve)
        }),
      ),
  )
  assert.ok(
    await panel.evaluate((el) => {
      const rect = el.getBoundingClientRect()
      return rect.top >= 0 && rect.left >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight
    }),
    'panel fits in the viewport',
  )
}

try {
  await page.context().setOffline(true)
  await page.goto(new URL('../docs/catalog.html#components', import.meta.url).href)
  const anchor = sample('Popover').locator('.ens-anchor').first()
  const pop = anchor.locator('[data-ens=popover]')
  const panel = anchor.locator('.ens-popover').first()
  await panel.evaluate((el) => el.addEventListener('beforetoggle', (e) => e.preventDefault(), { once: true }))
  await pop.click()
  await hidden(panel)
  assert.equal(await pop.getAttribute('aria-expanded'), 'false')
  await panel.evaluate((el) => {
    const hidden = document.createElement('input')
    hidden.type = 'hidden'
    el.prepend(hidden)
  })
  await pop.click()
  await focused(panel.locator('input[type=checkbox]').first())
  await press('Escape')
  for (const corner of ['top:left', 'top:right', 'bottom:left', 'bottom:right']) {
    await anchor.evaluate((node, corner) => {
      const [y, x] = corner.split(':')
      node.style.cssText = 'position:fixed;z-index:10;' + y + ':0;' + x + ':0'
    }, corner)
    await pop.click()
    await inView(panel)
    assert.equal(await pop.getAttribute('aria-expanded'), 'true')
    await press('Escape')
    await hidden(panel)
    await focused(pop)
  }

  await anchor.evaluate((el) => {
    el.removeAttribute('style')
    el.scrollIntoView({ block: 'center' })
  })
  await pop.click()
  await inView(panel)
  const before = await panel.boundingBox()
  await page.evaluate(() => window.scrollBy(0, 30))
  await inView(panel)
  assert.ok((await panel.boundingBox()).y < before.y)
  await page.setViewportSize({ width: 390, height: 640 })
  await inView(panel)
  const outside = sample('Popover').locator('button.outside')
  await anchor.evaluate((node) => {
    const button = document.createElement('button')
    button.className = 'outside'
    button.textContent = 'Outside'
    node.after(button)
  })
  await outside.click()
  await hidden(panel)
  await focused(outside)
  await pop.click()
  await panel.locator('[data-ens=dismiss]').click()
  await hidden(panel)
  await focused(pop)

  // Nest the real menu and supply deterministic labels for multi-letter typeahead.
  await panel.evaluate((el) => {
    const anchor = document.querySelector('#Dropdown .sample .ens-anchor')
    el.append(anchor)
    const menu = anchor.querySelector('[role=menu]')
    const item = menu.querySelector('[role=menuitem]')
    menu.replaceChildren(
      ...['Account', 'Delete', 'Preferences', 'Profile'].map((name) => {
        const button = item.cloneNode(false)
        button.disabled = name === 'Delete'
        button.dataset.value = name.toLowerCase()
        button.textContent = name
        return button
      }),
    )
    window.selections = []
    anchor.addEventListener('ens:select', (event) => window.selections.push(event.detail.value))
  })
  const dropdown = panel.locator('[data-ens=dropdown]')
  const menu = panel.locator('[role=menu]')
  const item = (value) => menu.locator('[data-value=' + value + ']')
  await pop.click()
  await dropdown.focus()
  await press('ArrowDown')
  await focused(item('account'))
  await item('delete').evaluate((el) => el.click())
  assert.deepEqual(await page.evaluate(() => window.selections), [])
  await press('ArrowDown')
  await focused(item('preferences'))
  await press('End')
  await focused(item('profile'))
  await press('ArrowDown')
  await focused(item('account'))
  await page.keyboard.type('pro')
  await focused(item('profile'))
  await press('Escape')
  await hidden(menu)
  await focused(dropdown)
  assert.ok(await panel.isVisible())
  await press('ArrowUp')
  await focused(item('profile'))
  await press('Enter')
  await hidden(menu)
  assert.deepEqual(await page.evaluate(() => window.selections), ['profile'])
  if (await panel.isVisible()) await press('Escape')
  await hidden(panel)

  const icon = sample('Tooltip').locator('[data-ens=tooltip]')
  const tip = sample('Tooltip').locator('[role=tooltip]')
  assert.ok(await icon.getAttribute('aria-label'))
  assert.equal(await icon.getAttribute('aria-describedby'), await tip.getAttribute('id'))
  await icon.focus()
  await inView(tip)
  await press('Escape')
  await hidden(tip)
  await focused(icon)
  await icon.blur()
  await page.mouse.move(1, 1)
  await icon.hover()
  await tip.hover()
  await page.waitForTimeout(350)
  assert.ok(await tip.isVisible())
  await page.mouse.move(1, 1)
  await hidden(tip)
  await icon.evaluate((el) =>
    el.addEventListener('click', () => {
      window.activated = true
    }),
  )
  await icon.tap()
  assert.ok(await page.evaluate(() => window.activated))
  await hidden(tip)

  const toast = sample('Toast').locator('[data-ens=toast]')
  const rows = sample('Toast').locator('.ens-toast')
  await toast.evaluate((el) => {
    el.scrollIntoView({ block: 'center' })
    delete el.dataset.action
    el.dataset.duration = '600'
    window.actions = 0
    el.addEventListener('ens:action', () => window.actions++)
  })
  await toast.click()
  await focused(toast)
  await rows.hover()
  await page.waitForTimeout(800)
  assert.equal(await rows.count(), 1)
  const dismiss = rows.getByRole('button', { name: 'Dismiss' })
  await dismiss.focus()
  await page.mouse.move(1, 1)
  await page.waitForTimeout(800)
  await focused(dismiss)
  await toast.focus()
  await hidden(rows)

  await toast.evaluate((el) => {
    el.dataset.action = 'Undo'
  })
  await toast.evaluate((el) => {
    window.announcements = []
    new MutationObserver((records) => {
      for (const { target } of records) {
        if (target.matches('[aria-live="polite"]') && target.textContent) {
          window.announcements.push(target.textContent)
        }
      }
    }).observe(el.closest('.ens-toaster'), { childList: true, subtree: true })
  })
  await toast.click()
  await toast.click()
  await focused(toast)
  await page.waitForTimeout(1100)
  assert.equal(await rows.count(), 2)
  const message = await toast.getAttribute('data-message')
  assert.deepEqual(await page.evaluate(() => window.announcements), [message, message])
  await rows.first().getByRole('button', { name: 'Undo' }).click()
  await hidden(rows.nth(1))
  assert.equal(await page.evaluate(() => window.actions), 1)
  await dismiss.click()
  await hidden(rows)
  assert.equal(await page.evaluate(() => window.actions), 1)
  assert.deepEqual(errors, [])
  console.log('Overlay interactions passed')
} finally {
  await browser.close()
}
