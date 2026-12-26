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
window.addEventListener('hashchange', () => {
  const target = find(location.hash.slice(1))
  if (target?.matches('.entry[hidden]')) {
    reset()
    target.scrollIntoView()
  }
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
find('theme').addEventListener('click', (event) => {
  const light = document.body.dataset.theme === 'light'
  document.body.dataset.theme = light ? 'dark' : 'light'
  const label = light ? 'Light theme' : 'Dark theme'
  event.currentTarget.setAttribute('aria-label', label)
  event.currentTarget.title = label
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
filter()
