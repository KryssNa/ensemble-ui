import { mountOverlays } from './overlays.js'
/** Ensemble UI · native controls. No global listeners or network requests on import. */
const bindings = new WeakMap()
const copies = new WeakMap()
const handledClicks = new WeakSet()

// Adapted from Cue's FAQ keyboard navigation. See THIRD_PARTY.md.
export function nextIndex(index, count, key) {
  if (!Number.isInteger(count) || count < 1) return -1
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (index - 1 + count) % count
  if (key === 'ArrowRight' || key === 'ArrowDown') return (index + 1) % count
  return -1
}

// Cue's CdPlayer time display, guarded for unavailable metadata.
export function timeLabel(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '–:––'
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}

export async function copyText(text, clipboard) {
  try {
    if (clipboard === undefined) clipboard = globalThis.navigator?.clipboard
    if (typeof clipboard?.writeText !== 'function') return false
    await clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export async function copyFeedback(button, text, onError, signal) {
  const previous = copies.get(button)
  if (button.disabled || signal?.aborted || previous?.pending) return
  previous?.reset()
  const current = { pending: true }
  current.reset = () => {
    signal?.removeEventListener('abort', current.reset)
    clearTimeout(current.timer)
    if (copies.get(button) !== current) return
    button.removeAttribute('aria-busy')
    delete button.dataset.result
    copies.delete(button)
  }
  signal?.addEventListener('abort', current.reset, { once: true })
  copies.set(button, current)
  button.setAttribute('aria-busy', 'true')
  delete button.dataset.result
  const ok = await copyText(text)
  if (signal?.aborted || button.isConnected === false) return current.reset()
  current.pending = false
  button.removeAttribute('aria-busy')
  button.dataset.result = ok ? 'ok' : 'error'
  current.timer = setTimeout(current.reset, ok ? 1600 : 3600)
  if (!ok) onError?.(text)
}

function selectTab(tab, own) {
  const group = tab.closest('[role="tablist"]')
  if (!own(group) || tab.disabled) return
  for (const item of group.querySelectorAll('[role="tab"]')) {
    if (!own(item) || item.dataset.ens !== 'tab' || item.closest('[role="tablist"]') !== group) continue
    const selected = item === tab
    item.setAttribute('aria-selected', String(selected))
    item.tabIndex = selected ? 0 : -1
    const panel = item.ownerDocument.getElementById(item.getAttribute('aria-controls'))
    if (
      own(panel) &&
      panel.getAttribute('role') === 'tabpanel' &&
      panel.getAttribute('aria-labelledby') === item.id
    )
      panel.hidden = !selected
  }
}

export function mount(root = document) {
  if (bindings.has(root)) return bindings.get(root)
  const lifetime = new AbortController()
  const releaseOverlays = mountOverlays(root)
  // Nested mounts own their events. Do not double-toggle on bubbling.
  const own = (node) => {
    if (!node || !root.contains(node)) return false
    for (let el = node; el && el !== root; el = el.parentNode) {
      if (bindings.has(el)) return false
    }
    return true
  }
  const click = (event) => {
    const btn = event.target.closest?.('button[data-ens]')
    if (
      event.defaultPrevented ||
      handledClicks.has(event) ||
      !own(btn) ||
      btn.disabled ||
      !btn.closest('.ens')
    )
      return
    // A callback may unmount this root before the same click reaches its parent.
    handledClicks.add(event)
    const ref = btn.ownerDocument.getElementById(btn.getAttribute('aria-controls') || '')
    switch (btn.dataset.ens) {
      case 'copy': {
        const source = btn.ownerDocument.getElementById(btn.dataset.source || '')
        if (btn.dataset.source && !own(source)) return
        const text = source ? source.textContent : btn.dataset.text
        if (text == null) return
        void copyFeedback(
          btn,
          text,
          (value) => {
            let selected = false
            if (
              source?.getClientRects().length &&
              source.checkVisibility?.({ visibilityProperty: true }) !== false &&
              own(source)
            ) {
              const range = source.ownerDocument.createRange()
              range.selectNodeContents(source)
              const selection = source.ownerDocument.getSelection()
              selection?.removeAllRanges()
              selection?.addRange(range)
              selected = Boolean(selection?.toString() && selection.toString() === value)
            }
            btn.dispatchEvent(
              new CustomEvent('ens:copyerror', { bubbles: true, detail: { text: value, selected } }),
            )
          },
          lifetime.signal,
        )
        break
      }
      case 'like': {
        const active = btn.getAttribute('aria-pressed') !== 'true'
        btn.setAttribute('aria-pressed', String(active))
        btn.dispatchEvent(new CustomEvent('ens:like', { bubbles: true, detail: { active } }))
        break
      }
      case 'tab':
        selectTab(btn, own)
        break
      case 'open':
        if (own(ref) && ref.tagName === 'DIALOG' && !ref.open) {
          btn.focus()
          ref.showModal()
        }
        break
      case 'remove':
      case 'undo': {
        if (!own(ref) || !ref.classList.contains('ens-fold')) return
        const undo = btn.ownerDocument.getElementById(btn.dataset.undo || '')
        const remove = ref.querySelector('[data-ens="remove"]')
        if (!own(undo) || !own(remove)) return
        const gone = btn.dataset.ens === 'remove'
        undo.hidden = false
        if (gone) undo.focus()
        ref.inert = gone
        ref.dataset.removed = String(gone)
        if (!gone) {
          remove.focus()
          undo.hidden = true
        }
        break
      }
    }
  }
  const keydown = (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const item = event.target.closest?.('[data-ens="tab"],.ens-faq summary')
    if (!own(item) || !item.closest('.ens')) return
    const isTab = item.dataset.ens === 'tab'
    if (
      (isTab && ['ArrowUp', 'ArrowDown'].includes(event.key)) ||
      (!isTab && ['ArrowLeft', 'ArrowRight'].includes(event.key))
    )
      return
    const selector = isTab ? '[role="tablist"]' : '[data-faq]'
    const group = item.closest(selector)
    if (!own(group)) return
    const items = [
      ...group.querySelectorAll(isTab ? '[data-ens="tab"]:not(:disabled)' : '.ens-faq summary'),
    ].filter((el) => own(el) && !el.closest('[hidden],[inert]') && el.closest(selector) === group)
    if (!items.includes(item)) return
    const next = nextIndex(items.indexOf(item), items.length, event.key)
    if (next < 0) return
    event.preventDefault()
    items[next].focus()
    if (isTab) selectTab(items[next], own)
  }
  root.addEventListener('click', click)
  root.addEventListener('keydown', keydown)
  const unmount = () => {
    if (lifetime.signal.aborted) return
    lifetime.abort()
    releaseOverlays()
    root.removeEventListener('click', click)
    root.removeEventListener('keydown', keydown)
    bindings.delete(root)
  }
  bindings.set(root, unmount)
  return unmount
}
