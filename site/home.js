const theme = document.getElementById('theme')
function labelTheme() {
  theme.title = document.body.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  theme.setAttribute('aria-label', theme.title)
}
labelTheme()
theme.addEventListener('click', () => {
  const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark'
  document.body.setAttribute('data-switching-theme', '')
  document.body.dataset.theme = next
  // Resolve the new palette before enabling hover transitions again.
  void document.body.offsetWidth
  document.body.removeAttribute('data-switching-theme')
  try {
    localStorage.setItem('ensemble-theme', next)
  } catch {}
  labelTheme()
})

const finder = document.querySelector('.ens-finder')
const input = finder.elements.q
const popup = finder.querySelector('.ens-matches')
const options = [...popup.querySelectorAll('[role=option]')]
let matches = []
let current

function select(option) {
  current?.setAttribute('aria-selected', 'false')
  current = option
  if (!option) {
    input.removeAttribute('aria-activedescendant')
    return
  }
  option.setAttribute('aria-selected', 'true')
  input.setAttribute('aria-activedescendant', option.id)
  option.scrollIntoView({ block: 'nearest' })
}

function show(open) {
  input.setAttribute('aria-expanded', String(open))
  popup.hidden = !open
  if (open) {
    requestAnimationFrame(fitResults)
  }
  select(null)
}

function filter() {
  const query = input.value.trim().toLowerCase()
  matches = options.filter((option) => {
    option.hidden = !option.textContent.toLowerCase().includes(query)
    return !option.hidden
  })
  popup.querySelector('p').hidden = matches.length > 0
  show(true)
}

document.addEventListener('keydown', (event) => {
  if (event.key === '/' && event.target !== input && !event.metaKey && !event.ctrlKey && !event.altKey) {
    event.preventDefault()
    input.focus()
    input.select()
  }
})
input.addEventListener('input', filter)
input.addEventListener('focus', () => {
  if (input.value) filter()
})
input.addEventListener('click', filter)
input.addEventListener('keydown', (event) => {
  if (event.isComposing) return
  if (event.key === 'Escape') {
    if (popup.hidden) input.value = ''
    show(false)
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  if (popup.hidden) filter()
  const direction = event.key === 'ArrowDown' ? 1 : -1
  const start = current ? matches.indexOf(current) : direction === 1 ? -1 : 0
  if (matches.length) select(matches[(start + direction + matches.length) % matches.length])
})
finder.addEventListener('focusout', (event) => {
  if (!finder.contains(event.relatedTarget)) show(false)
})
document.addEventListener('pointerdown', (event) => {
  if (!finder.contains(event.target)) show(false)
})
finder.addEventListener('submit', (event) => {
  if (!current) filter()
  const target = current || (input.value.trim() && matches.length === 1 && matches[0])
  if (target) {
    event.preventDefault()
    target.click()
  }
})

// Leave room for the keyboard and navigation when search opens on a phone.
function fitResults() {
  if (popup.hidden) return
  const viewport = window.visualViewport
  const bottom = (viewport?.height || innerHeight) + (viewport?.offsetTop || 0)
  const nav = document.querySelector('.nav-tabs').getBoundingClientRect()
  const field = finder.getBoundingClientRect()
  const below = Math.min(bottom, nav.top > field.bottom ? nav.top : bottom) - field.bottom
  const above = field.top - (viewport?.offsetTop || 0)
  const flip = below < 160 && above > below
  popup.classList.toggle('above', flip)
  popup.style.setProperty('--available', Math.max(100, flip ? above : below) + 'px')
}
window.visualViewport?.addEventListener('resize', fitResults)
window.visualViewport?.addEventListener('scroll', fitResults)
window.addEventListener('scroll', fitResults, { passive: true })
