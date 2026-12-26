mount()
const find = (id) => document.getElementById(id)
const filters = [...document.querySelectorAll('[data-filter]')]
const entries = [...document.querySelectorAll('.entry')].map((item) => ({
  item,
  search: [
    item.id,
    item.dataset.group,
    item.querySelector('.reference p').textContent,
    item.querySelector('.sample').textContent,
  ]
    .join(' ')
    .toLowerCase(),
}))
const search = find('search')
const category = find('category')
function filter() {
  const terms = search.value.toLowerCase().trim().split(/\s+/)
  let count = 0
  for (const entry of entries) {
    entry.item.hidden =
      (category.value !== 'All' && category.value !== entry.item.dataset.group) ||
      !terms.every((term) => entry.search.includes(term))
    if (!entry.item.hidden) count++
  }
  find('none').hidden = count !== 0
  find('results').textContent = count
  find('results').setAttribute('aria-label', count + (count === 1 ? ' component' : ' components'))
  filters.forEach((btn) => btn.setAttribute('aria-pressed', String(category.value === btn.dataset.filter)))
}
filters.forEach((btn) =>
  btn.addEventListener('click', () => {
    category.value = btn.dataset.filter
    filter()
  }),
)
category.addEventListener('change', filter)
search.addEventListener('input', filter)
function reset() {
  category.value = 'All'
  search.value = ''
  filter()
}
find('clear').addEventListener('click', () => {
  reset()
  search.focus()
})
let routedDialog
function route(source) {
  const id = location.hash.slice(1)
  const target = find(id)
  if (routedDialog && routedDialog !== target && routedDialog.open) routedDialog.close()
  if (id === 'guide' || id === 'tokens') {
    if (!target.open) {
      const opener = source || document.querySelector('[aria-controls="' + id + '"]')
      routedDialog = target
      opener.focus({ preventScroll: true })
      target.showModal()
      target.addEventListener(
        'close',
        () => {
          if (target.open) return
          if (routedDialog === target) routedDialog = null
          if (location.hash === '#' + id)
            history.replaceState(null, '', location.pathname + location.search + '#components')
        },
        { once: true },
      )
    }
  } else if (target?.matches('.entry')) {
    if (target.hidden) reset()
    target.scrollIntoView({ block: 'center' })
  }
}
window.addEventListener('hashchange', () => route())
document.querySelector('.quick-start').addEventListener('click', (event) => {
  if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return
  event.preventDefault()
  // Native fragment navigation would move focus away from the clicked opener.
  history.pushState(null, '', '#guide')
  route(event.currentTarget)
})
document.addEventListener('keydown', (event) => {
  if (
    event.key === '/' &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.target.matches('input,textarea,select') &&
    !document.querySelector('dialog[open]')
  ) {
    event.preventDefault()
    search.focus()
  }
})
function theme(mode) {
  document.body.setAttribute('data-switching-theme', '')
  document.body.dataset.theme = mode
  // Resolve the new palette before enabling hover transitions again.
  void document.body.offsetWidth
  document.body.removeAttribute('data-switching-theme')
  const label = mode === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
  find('theme').setAttribute('aria-label', label)
  find('theme').title = label
}
try {
  if (localStorage.getItem('ensemble-theme') === 'light') theme('light')
} catch {}
find('theme').addEventListener('click', () => {
  theme(document.body.dataset.theme === 'dark' ? 'light' : 'dark')
  try {
    localStorage.setItem('ensemble-theme', document.body.dataset.theme)
  } catch {}
})
// Reset before the delegated write, even if the clipboard rejects immediately.
document.addEventListener(
  'click',
  (event) => {
    const btn = event.target.closest('button[data-ens="copy"]')
    const hint = btn?.parentElement.querySelector('.hint')
    if (hint) hint.textContent = ''
  },
  true,
)
document.addEventListener('ens:copyerror', (event) => {
  const hint = event.target.parentElement.querySelector('.hint')
  if (hint)
    hint.textContent = event.detail.selected
      ? 'Text selected. Use your device’s Copy command.'
      : 'Select the text and copy it manually.'
})
document.addEventListener('click', (event) => {
  const btn = event.target.closest('button')
  if (btn?.matches('.close')) btn.closest('dialog').close()
  if (btn?.matches('.inspect')) {
    const card = btn.closest('.entry')
    const dialog = card.querySelector('.reference')
    const preview = card.querySelector('.preview')
    // Move the live sample so its state and HTML IDs are preserved.
    card.style.minHeight = card.offsetHeight + 'px'
    dialog.querySelector('header').after(preview)
    dialog.addEventListener(
      'close',
      () => {
        card.prepend(preview)
        card.style.minHeight = ''
      },
      { once: true },
    )
    btn.focus()
    dialog.showModal()
    dialog.scrollTop = 0
  }
})
search.value = new URLSearchParams(location.search).get('q') || ''
filter()

const viewButtons = [...document.querySelectorAll('[data-view]')]
function setView(value) {
  const list = value === 'list'
  document.querySelector('.grid').classList.toggle('list', list)
  for (const button of viewButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.view === (list ? 'list' : 'grid')))
  }
}
for (const button of viewButtons) {
  button.addEventListener('click', () => {
    setView(button.dataset.view)
    try {
      localStorage.setItem('ensemble-layout', button.dataset.view)
    } catch {}
  })
}
try {
  setView(localStorage.getItem('ensemble-layout'))
} catch {}
route()

const tokenSearch = find('find-token')
const tokenList = [...document.querySelectorAll('#tokens .token')]
tokenSearch.addEventListener('input', () => {
  const text = tokenSearch.value.trim().toLowerCase()
  for (const row of tokenList) {
    row.hidden = !row.dataset.key.includes(text)
  }
  find('token-empty').hidden = tokenList.some((row) => !row.hidden)
})
