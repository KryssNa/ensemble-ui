/** Native overlays. Sharing a document stack keeps nested mounts in dismissal order. */
const overlayRoots = new WeakMap()
const overlayStacks = new WeakMap()
const overlayEvents = new WeakSet()
const toastStacks = new WeakMap()

function placeOverlay(trigger, panel, hint) {
  const doc = trigger.ownerDocument
  const view = doc.defaultView.visualViewport
  const x = view?.offsetLeft ?? 0
  const y = view?.offsetTop ?? 0
  const width = view?.width ?? doc.documentElement.clientWidth
  const height = view?.height ?? doc.documentElement.clientHeight
  const gap = parseFloat(getComputedStyle(panel).getPropertyValue('--ens-gap')) || 10
  panel.style.maxWidth = `min(var(--ens-dialog), ${Math.max(0, width - 2 * gap)}px)`
  panel.style.maxHeight = Math.max(0, height - 2 * gap) + 'px'
  const anchor = trigger.getBoundingClientRect()
  const box = panel.getBoundingClientRect()
  const above = anchor.top - y - 2 * gap
  const below = y + height - anchor.bottom - 2 * gap
  const up = below < box.height && (above > below || above >= box.height)
  const left = hint
    ? anchor.left + (anchor.width - box.width) / 2
    : getComputedStyle(trigger).direction === 'rtl'
      ? anchor.right - box.width
      : anchor.left
  const top = up ? anchor.top - gap - box.height : anchor.bottom + gap
  panel.style.left = Math.max(x + gap, Math.min(left, x + width - gap - box.width)) + 'px'
  panel.style.top = Math.max(y + gap, Math.min(top, y + height - gap - box.height)) + 'px'
}

function isAvailable(item) {
  return (
    !item.closest('[hidden],[inert]') &&
    item.getClientRects().length &&
    getComputedStyle(item).visibility === 'visible'
  )
}

function menuItems(panel) {
  return [...panel.querySelectorAll('.ens-menuitem:enabled:not([aria-disabled="true"])')].filter(
    (item) => isAvailable(item) && item.closest('.ens-dropdown') === panel,
  )
}

function menuNavigation(panel, close) {
  let query = ''
  let last = 0
  return (event) => {
    const { key, target } = event
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
    if (key === 'Tab') {
      close(true)
      return
    }
    const items = menuItems(panel)
    const index = items.indexOf(target)
    let next
    if (key === 'Home') next = items[0]
    else if (key === 'End') next = items.at(-1)
    else if (key === 'ArrowDown') next = items[index + 1] || items[0]
    else if (key === 'ArrowUp') next = items[index - 1] || items.at(-1)
    else if (key.length === 1 && key !== ' ') {
      const letter = key.toLocaleLowerCase()
      query = event.timeStamp - last > 600 || query === letter ? letter : query + letter
      last = event.timeStamp
      const start = query.length > 1 ? Math.max(0, index) : index + 1
      next = items
        .slice(start)
        .concat(items.slice(0, start))
        .find((item) => item.textContent.trim().toLocaleLowerCase().startsWith(query))
    } else return
    event.preventDefault()
    next?.focus()
  }
}

function openOverlay(trigger, panel, stack, owned, last) {
  const doc = trigger.ownerDocument
  const win = doc.defaultView
  const hint = trigger.dataset.ens === 'tooltip'
  const menu = trigger.dataset.ens === 'dropdown'
  const lifetime = new AbortController()
  const { signal } = lifetime
  let timer
  let hovering = false
  const contains = (node) => trigger.contains(node) || panel.contains(node)
  const position = () => {
    if (!trigger.isConnected || !panel.isConnected || trigger.disabled || !trigger.getClientRects().length)
      close()
    else placeOverlay(trigger, panel, hint)
  }
  const observer = new win.ResizeObserver(position)
  function close(restore = false) {
    if (signal.aborted) return
    lifetime.abort()
    observer.disconnect()
    clearTimeout(timer)
    stack.delete(trigger)
    owned.delete(close)
    if (!hint) trigger.setAttribute('aria-expanded', 'false')
    if (panel.matches(':popover-open')) panel.hidePopover()
    if (restore) trigger.focus({ preventScroll: true })
  }
  const enter = () => {
    hovering = true
    clearTimeout(timer)
  }
  const leave = () => {
    hovering = false
    clearTimeout(timer)
    timer = setTimeout(() => {
      if (!contains(doc.activeElement)) close()
    }, 200)
  }
  const outside = (event) => {
    if (!contains(event.target) && !(hint && hovering && event.type === 'focusin')) close()
  }
  if (!hint) {
    for (const entry of [...stack.values()]) {
      if (!entry.panel.contains(trigger)) entry.close()
    }
    trigger.setAttribute('aria-expanded', 'true')
  }
  stack.set(trigger, { panel, close, enter })
  owned.add(close)
  doc.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || event.isComposing || [...stack.keys()].at(-1) !== trigger) return
      event.preventDefault()
      event.stopImmediatePropagation()
      close(!hint)
    },
    { capture: true, signal },
  )
  for (const type of ['pointerdown', 'click', 'focusin']) {
    doc.addEventListener(type, outside, { capture: true, signal })
  }
  if (hint) {
    for (const node of [trigger, panel]) {
      node.addEventListener('pointerenter', enter, { signal })
      node.addEventListener('pointerleave', leave, { signal })
    }
    trigger.addEventListener(
      'focusout',
      () => {
        if (!hovering) close()
      },
      { signal },
    )
  } else {
    if (menu) panel.addEventListener('keydown', menuNavigation(panel, close), { signal })
    panel.addEventListener(
      'click',
      (event) => {
        const item = event.target.closest?.(menu ? '.ens-menuitem' : '[data-ens="dismiss"]')
        if (
          !item ||
          item.closest('.ens-popover') !== panel ||
          event.defaultPrevented ||
          item.matches(':disabled,[aria-disabled="true"]')
        )
          return
        close(true)
        if (menu) {
          const label = trigger.querySelector('[data-ens-label]')
          if (label) label.textContent = item.textContent.trim()
          trigger.dispatchEvent(
            new CustomEvent('ens:select', {
              bubbles: true,
              detail: { value: item.dataset.value },
            }),
          )
        }
      },
      { signal },
    )
  }
  panel.addEventListener(
    'toggle',
    () => {
      if (!panel.matches(':popover-open')) close()
    },
    { signal },
  )
  panel.showPopover()
  // A consumer can veto the open operation in beforetoggle.
  if (!panel.matches(':popover-open')) return close()
  position()
  if (signal.aborted) return
  observer.observe(trigger)
  observer.observe(panel)
  win.addEventListener('scroll', position, { capture: true, signal })
  win.addEventListener('resize', position, { signal })
  win.visualViewport?.addEventListener('scroll', position, { signal })
  win.visualViewport?.addEventListener('resize', position, { signal })
  if (!hint) {
    const first = menu
      ? menuItems(panel).at(last ? -1 : 0)
      : [
          ...panel.querySelectorAll(
            'button:enabled,a[href],input:enabled,select:enabled,textarea:enabled,[tabindex="0"]',
          ),
        ].find(isAvailable)
    panel.tabIndex = -1
    first?.focus({ preventScroll: true })
    if (!panel.contains(doc.activeElement)) panel.focus({ preventScroll: true })
    if (menu && last) panel.scrollTop = panel.scrollHeight
  }
}

// Use one top-layer queue per document or modal. If its owner goes away,
// keep pending notices with the next mounted owner.
function enqueueToast(trigger, owned, onAction) {
  const doc = trigger.ownerDocument
  const scope = trigger.closest('dialog[open]') || doc
  const host = trigger.closest('.ens-toaster')?.querySelector('.ens-queue')
  const { message, tone, action, duration } = trigger.dataset
  if (!host || !message) return
  const stack = toastStacks.get(scope) || new Map()
  toastStacks.set(scope, stack)
  const queue = stack.keys().next().value?.parentElement || host
  const row = doc.createElement('div')
  const notice = doc.createElement('div')
  const text = doc.createElement('span')
  row.className = 'ens-toast'
  notice.className = 'ens-notice'
  notice.dataset.tone = tone || 'info'
  text.textContent = message
  notice.append(text)
  const inner = doc.createElement('div')
  inner.append(notice)
  row.append(inner)
  stack.set(row, host)
  queue.setAttribute('popover', 'manual')
  queue.append(row)
  if (!queue.matches(':popover-open')) queue.showPopover()
  queue.scrollTop = queue.scrollHeight

  const status = doc.createElement('span')
  status.className = 'ens-announcement'
  status.setAttribute('aria-live', 'polite')
  host.parentNode.append(status)
  const announce = requestAnimationFrame(() => {
    status.textContent = message
  })
  let timer
  let remaining = Number(duration ?? 5000)
  let start
  let hovered = false
  function remove() {
    clearTimeout(timer)
    cancelAnimationFrame(announce)
    status.remove()
    owned.delete(remove)
    const current = row.parentElement
    row.inert = true
    row.remove()
    stack.delete(row)
    const next = stack.values().next().value
    if ([...stack.values()].includes(current)) return
    if (current.matches(':popover-open')) current.hidePopover()
    current.removeAttribute('popover')
    if (next) {
      next.setAttribute('popover', 'manual')
      next.append(...stack.keys())
      if (next.isConnected) next.showPopover()
    }
  }
  owned.add(remove)
  function dismiss() {
    if (row.inert) return
    if (row.contains(doc.activeElement)) trigger.focus({ preventScroll: true })
    row.inert = true
    clearTimeout(timer)
    timer = setTimeout(remove, 300)
  }
  function button(label, run) {
    const btn = doc.createElement('button')
    btn.className = 'ens-btn'
    btn.type = 'button'
    btn.textContent = label
    btn.addEventListener('click', run)
    notice.append(btn)
    return btn
  }
  if (action)
    button(action, () => {
      if (row.inert) return
      dismiss()
      trigger.dispatchEvent(new CustomEvent('ens:action', { bubbles: true }))
      onAction?.()
    })
  button('Dismiss', dismiss).dataset.kind = 'quiet'
  function pause() {
    if (timer == null || row.inert) return
    clearTimeout(timer)
    timer = null
    remaining -= performance.now() - start
  }
  function resume() {
    if (hovered || row.inert || row.contains(doc.activeElement) || timer != null) return
    start = performance.now()
    timer = setTimeout(dismiss, remaining)
  }
  if (!action && remaining > 0) {
    row.addEventListener('pointerenter', () => {
      hovered = true
      pause()
    })
    row.addEventListener('pointerleave', () => {
      hovered = false
      resume()
    })
    row.addEventListener('focusin', pause)
    row.addEventListener('focusout', () => queueMicrotask(resume))
    resume()
  }
}

export function mountOverlays(root, captureAction) {
  if (overlayRoots.has(root)) return overlayRoots.get(root)
  const doc = root.ownerDocument || root
  if (!doc.defaultView) return () => {}
  const stack = overlayStacks.get(doc) || new Map()
  overlayStacks.set(doc, stack)
  const owned = new Set()
  const lifetime = new AbortController()
  let touch
  function handle(event) {
    if (event.type === 'pointerdown') touch = event.pointerType === 'touch' ? event.target : null
    if (event.type === 'keydown' || event.type === 'click') touch = null
    if (event.defaultPrevented || overlayEvents.has(event)) return
    const trigger = event.target.closest?.('button[data-ens]')
    if (!trigger || trigger.disabled || !trigger.closest('.ens')) return
    for (let node = trigger; node && node !== root; node = node.parentNode) {
      if (overlayRoots.has(node)) return
    }
    const kind = trigger.dataset.ens
    if (kind === 'toast' && event.type === 'click') {
      overlayEvents.add(event)
      // Each action belongs to the notification that was enqueued.
      enqueueToast(trigger, owned, captureAction?.())
      return
    }
    const hint = kind === 'tooltip'
    const arrows =
      kind === 'dropdown' &&
      event.type === 'keydown' &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp')
    if (hint) {
      if (touch && trigger.contains(touch)) return
      if (event.type !== 'focusin' && (event.type !== 'pointerover' || event.pointerType === 'touch')) return
    } else if (!['popover', 'dropdown'].includes(kind) || (!arrows && event.type !== 'click')) return
    const panel = trigger.nextElementSibling
    if (
      !panel?.matches(hint ? '.ens-tooltip' : '.ens-popover') ||
      trigger.getAttribute(hint ? 'aria-describedby' : 'aria-controls') !== panel.id
    )
      return
    overlayEvents.add(event)
    if (arrows) event.preventDefault()
    const active = stack.get(trigger)
    if (active) {
      if (!hint) active.close(true)
      else if (event.type === 'pointerover') active.enter()
      return
    }
    openOverlay(trigger, panel, stack, owned, event.key === 'ArrowUp')
    if (hint && event.type === 'pointerover') stack.get(trigger)?.enter()
  }
  for (const type of ['click', 'keydown', 'pointerdown', 'pointerover', 'focusin']) {
    root.addEventListener(type, handle, { signal: lifetime.signal })
  }
  const cleanup = () => {
    if (lifetime.signal.aborted) return
    lifetime.abort()
    overlayRoots.delete(root)
    for (const remove of owned) remove()
  }
  overlayRoots.set(root, cleanup)
  return cleanup
}
