'use client'
import { createElement as h, useCallback, useEffect, useId, useRef, useState } from 'react'
import { copyFeedback, nextIndex } from './kit.js'
import { mountOverlays } from './overlays.js'

export function Theme({ theme = 'dark', children, style, className = '' }) {
  return h('div', { className: ('ens ' + className).trim(), 'data-theme': theme, style }, children)
}
export function Button({
  kind = 'primary',
  type = 'button',
  busy,
  disabled,
  className = '',
  children,
  ...rest
}) {
  return h(
    'button',
    {
      ...rest,
      type,
      className: ('ens-btn ' + className).trim(),
      'data-kind': kind,
      'aria-busy': busy || rest['aria-busy'],
      disabled: disabled || busy,
    },
    children,
  )
}
export function CopyButton({ text, label = 'Copy', onError, disabled }) {
  const session = useRef(null)
  const bind = useCallback(
    (node) => {
      session.current?.abort()
      session.current = node ? new AbortController() : null
    },
    [text],
  )
  return h(
    'button',
    {
      ref: bind,
      disabled,
      className: 'ens-btn ens-copy',
      type: 'button',
      'aria-live': 'polite',
      onClick: (e) => {
        void copyFeedback(e.currentTarget, text, onError, session.current.signal)
      },
    },
    h('span', null, label),
    h('span', null, 'Copied'),
    h('span', null, 'Copy failed'),
  )
}
export function LikeButton({ pressed, onChange, label = 'Like', disabled }) {
  return h(
    'button',
    {
      className: 'ens-like',
      type: 'button',
      'aria-label': label,
      'aria-pressed': pressed,
      disabled,
      onClick: () => onChange(!pressed),
    },
    h(
      'svg',
      { viewBox: '0 0 24 24', 'aria-hidden': true },
      h('path', { d: 'M12 21 3.8 13C-2 7 6 0 12 6c6-6 14 1 8.2 7Z' }),
    ),
  )
}
export function Switch({ label, checked, onChange, disabled, name }) {
  return h(
    'label',
    { className: 'ens-toggle' },
    h('input', {
      type: 'checkbox',
      role: 'switch',
      checked,
      disabled,
      name,
      onChange: (e) => onChange(e.currentTarget.checked),
    }),
    label,
  )
}
export function Field({ label, error, id, className = '', ...props }) {
  const auto = useId()
  const name = id || auto
  return h(
    'div',
    { className: 'ens-stack' },
    h('label', { htmlFor: name }, label),
    h('input', {
      ...props,
      id: name,
      className: ('ens-field ' + className).trim(),
      'aria-invalid': error ? true : props['aria-invalid'],
      'aria-describedby':
        [props['aria-describedby'], error && name + '-error'].filter(Boolean).join(' ') || undefined,
    }),
    error
      ? h('span', { id: name + '-error', className: 'ens-error', role: 'alert', 'data-tone': 'bad' }, error)
      : null,
  )
}
export function Tabs({ label, items, initial = 0 }) {
  const uid = useId()
  const [choice, setChoice] = useState(() => items[initial]?.id)
  const refs = useRef([])
  const enabled = items.filter((item) => !item.disabled)
  const selected = enabled.find((item) => item.id === choice) ?? enabled[0]
  if (!items.length) return null
  function onKey(e, index) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || ['ArrowUp', 'ArrowDown'].includes(e.key)) return
    const next = nextIndex(enabled.indexOf(items[index]), enabled.length, e.key)
    if (next < 0) return
    e.preventDefault()
    setChoice(enabled[next].id)
    refs.current[items.indexOf(enabled[next])]?.focus()
  }
  return h(
    'div',
    null,
    h(
      'div',
      { role: 'tablist', 'aria-label': label, className: 'ens-tabs' },
      items.map((item, i) =>
        h(
          'button',
          {
            type: 'button',
            role: 'tab',
            disabled: item.disabled,
            id: uid + '-tab-' + i,
            key: item.id,
            ref: (node) => {
              refs.current[i] = node
            },
            className: 'ens-tab',
            'aria-selected': selected === item,
            'aria-controls': uid + '-panel-' + i,
            tabIndex: selected === item ? 0 : -1,
            onClick: () => setChoice(item.id),
            onKeyDown: (e) => onKey(e, i),
          },
          item.label,
        ),
      ),
    ),
    items.map((item, i) =>
      h(
        'div',
        {
          className: 'ens-panel',
          role: 'tabpanel',
          key: item.id,
          id: uid + '-panel-' + i,
          'aria-labelledby': uid + '-tab-' + i,
          hidden: selected !== item,
          tabIndex: 0,
        },
        item.content,
      ),
    ),
  )
}
export function FAQ({ items }) {
  function onKey(e) {
    if (
      e.target.tagName !== 'SUMMARY' ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)
    )
      return
    const rows = [...e.currentTarget.querySelectorAll(':scope > details > summary')]
    if (!rows.includes(e.target)) return
    const next = nextIndex(rows.indexOf(e.target), rows.length, e.key)
    if (next >= 0) {
      e.preventDefault()
      rows[next].focus()
    }
  }
  return h(
    'div',
    { onKeyDown: onKey },
    items.map((item) =>
      h(
        'details',
        { className: 'ens-faq', key: item.id },
        h('summary', null, item.question),
        h('div', null, item.answer),
      ),
    ),
  )
}
export function Dialog({ trigger, title, children, closeLabel = 'Close' }) {
  const ref = useRef(null)
  const id = useId()
  return h(
    'div',
    null,
    h(
      Button,
      {
        kind: 'secondary',
        'aria-haspopup': 'dialog',
        onClick: (e) => {
          e.currentTarget.focus()
          ref.current?.showModal()
        },
      },
      trigger,
    ),
    h(
      'dialog',
      { ref, className: 'ens-dialog', 'aria-labelledby': id },
      h(
        'div',
        { className: 'ens-stack' },
        h('strong', { id }, title),
        children,
        h(Button, { kind: 'secondary', onClick: () => ref.current?.close() }, closeLabel),
      ),
    ),
  )
}
function useOverlay(onSelect, onAction) {
  const ref = useRef(null)
  const latest = useRef({ onSelect, onAction })
  useEffect(() => {
    latest.current = { onSelect, onAction }
  }, [onSelect, onAction])
  useEffect(() => {
    const root = ref.current
    const unmount = mountOverlays(root, () => latest.current.onAction)
    const trigger = root.firstElementChild
    const handle = (event) => latest.current.onSelect?.(event.detail.value)
    trigger.addEventListener('ens:select', handle)
    return () => {
      trigger.removeEventListener('ens:select', handle)
      unmount()
    }
  }, [])
  return ref
}

function Panel({ trigger, children, disabled, onSelect, menu = false }) {
  const id = useId()
  const ref = useOverlay(onSelect)
  return h(
    'span',
    { ref, className: 'ens-anchor' },
    h(
      Button,
      {
        kind: 'secondary',
        disabled,
        'data-ens': menu ? 'dropdown' : 'popover',
        'aria-expanded': false,
        'aria-controls': id,
        'aria-haspopup': menu ? 'menu' : undefined,
      },
      trigger,
    ),
    h(
      'div',
      {
        id,
        popover: 'manual',
        className: menu ? 'ens-popover ens-dropdown' : 'ens-popover',
        role: menu ? 'menu' : undefined,
        'aria-label': menu ? trigger : undefined,
      },
      children,
    ),
  )
}

export function Popover({ trigger, children, disabled }) {
  return h(Panel, { trigger, disabled }, children)
}

export function Dropdown({ label, items, onSelect, disabled }) {
  return h(
    Panel,
    { menu: true, trigger: label, onSelect, disabled: disabled || !items.some((item) => !item.disabled) },
    items.map(({ value, label, disabled }) =>
      h(
        'button',
        {
          key: value,
          type: 'button',
          className: 'ens-menuitem',
          role: 'menuitem',
          tabIndex: -1,
          'data-value': value,
          disabled,
        },
        label,
      ),
    ),
  )
}

export function Tooltip({ label, tip, children, onClick, disabled, pressed }) {
  const id = useId()
  const ref = useOverlay()
  return h(
    'span',
    { ref, className: 'ens-anchor' },
    h(
      Button,
      {
        kind: 'quiet',
        'data-ens': 'tooltip',
        'aria-label': label,
        'aria-describedby': id,
        'aria-pressed': pressed,
        onClick,
        disabled,
      },
      children,
    ),
    h('span', { id, popover: 'manual', className: 'ens-tooltip', role: 'tooltip' }, tip),
  )
}

export function Toast({ trigger, message, tone = 'info', duration = 5000, action, onAction }) {
  const ref = useOverlay(undefined, onAction)
  return h(
    'div',
    { ref, className: 'ens-toaster' },
    h(
      Button,
      {
        kind: 'secondary',
        'data-ens': 'toast',
        'data-message': message,
        'data-tone': tone,
        'data-duration': duration,
        'data-action': action,
      },
      trigger,
    ),
    h('div', { className: 'ens-queue' }),
  )
}

export function Notice({ tone = 'info', children }) {
  return h(
    'div',
    { className: 'ens-notice', 'data-tone': tone, role: tone === 'bad' ? 'alert' : 'status' },
    children,
  )
}
export function EmptyState({ title, children, action }) {
  return h(
    'div',
    { className: 'ens-empty ens-stack' },
    h('strong', null, title),
    children && h('div', { className: 'ens-muted' }, children),
    action,
  )
}
export function Status({ tone = 'info', children }) {
  return h('span', { className: 'ens-status', 'data-tone': tone, role: 'status' }, children)
}
export function Progress({ value, max = 100, label }) {
  const total = Number.isFinite(max) && max > 0 ? max : 100
  const measured = Number.isFinite(value) ? Math.min(total, Math.max(0, value)) : undefined
  return h('progress', { className: 'ens-progress', 'aria-label': label, value: measured, max: total })
}
export function Skeleton({ label = 'Loading', height = 50 }) {
  return h('div', {
    className: 'ens-skeleton',
    role: 'status',
    'aria-label': label,
    'aria-busy': true,
    style: { height },
  })
}
export function TrackCard({ title, artist, src, action }) {
  return h(
    'article',
    { className: 'ens-track' },
    h('div', { className: 'ens-disc', 'aria-hidden': true }),
    h('div', null, h('strong', null, title), h('div', { className: 'ens-muted' }, artist)),
    action,
    src && h('audio', { key: src, controls: true, preload: 'none', src, 'aria-label': title }),
  )
}
export function UndoRow({ children, removeLabel = 'Remove', undoLabel = 'Undo', onChange }) {
  const [removed, setRemoved] = useState(false)
  const remove = useRef(null)
  const undo = useRef(null)
  function toggle(value) {
    // Transfer focus before the active button becomes inert or hidden.
    if (value) {
      undo.current.hidden = false
      undo.current.focus()
    } else {
      remove.current.closest('.ens-fold').inert = false
      remove.current.focus()
    }
    setRemoved(value)
    onChange?.(value)
  }
  return h(
    'div',
    { className: 'ens-undo' },
    h(
      'div',
      {
        className: 'ens-fold',
        'data-removed': String(removed),
        ref: (node) => {
          if (node) node.inert = removed
        },
      },
      h(
        'div',
        null,
        h(
          'div',
          { className: 'ens-row' },
          children,
          h(
            'button',
            { ref: remove, type: 'button', className: 'ens-btn', onClick: () => toggle(true) },
            removeLabel,
          ),
        ),
      ),
    ),
    h(
      'button',
      { className: 'ens-btn', type: 'button', ref: undo, hidden: !removed, onClick: () => toggle(false) },
      undoLabel,
    ),
  )
}
