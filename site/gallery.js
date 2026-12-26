const el = (id) => document.getElementById(id)
const cards = [...document.querySelectorAll('.pattern')]
const categories = [...document.querySelectorAll('[data-filter]')]
const stage = el('stage')
const file = el('file')
const live = el('live')
const search = el('search')
const category = el('category')
let current
let activeRequest

function filter() {
  const words = search.value.trim().toLowerCase().split(/\s+/)
  let count = 0
  for (const link of cards) {
    const data = link.dataset
    const content = ('patterns ' + link.textContent + ' ' + data.file + ' ' + data.dependency).toLowerCase()
    link.hidden =
      (category.value !== 'All' && category.value !== data.kind) || !words.every((w) => content.includes(w))
    if (!link.hidden) count++
  }
  for (const button of categories)
    button.setAttribute('aria-pressed', String(button.dataset.filter === category.value))
  el('none').hidden = count !== 0
  el('results').textContent = count
  el('results').setAttribute('aria-label', count + (count === 1 ? ' pattern' : ' patterns'))
}
for (const button of categories)
  button.onclick = () => {
    category.value = button.dataset.filter
    filter()
  }
search.oninput = category.onchange = filter
search.value = new URLSearchParams(location.search).get('q') || ''
filter()
el('clear').onclick = () => {
  search.value = ''
  category.value = 'All'
  filter()
  search.focus()
}
addEventListener('keydown', (event) => {
  if (
    !stage.open &&
    event.key === '/' &&
    event.target !== search &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey
  ) {
    event.preventDefault()
    search.focus()
  }
})

function supportsScene() {
  if (current.dataset.dependency !== 'three' || current.dataset.file.startsWith('59-')) return true
  const context = document.createElement('canvas').getContext('webgl2')
  context?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(context)
}

function setMode(code, play = false) {
  activeRequest?.abort()
  live.replaceChildren()
  live.hidden = code
  el('code').hidden = !code
  el('demo').setAttribute('aria-pressed', String(!code))
  el('source').setAttribute('aria-pressed', String(code))
  el('refresh').disabled = code
  if (code) {
    readSource()
    return
  }
  const paused = !play && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (paused || !supportsScene()) {
    const panel = document.createElement('div')
    panel.className = 'poster-state'
    panel.append(current.querySelector('img').cloneNode())
    if (paused) {
      const start = document.createElement('button')
      start.className = 'ens-btn'
      start.textContent = 'Play interactive preview'
      start.onclick = () => setMode(false, true)
      panel.append(start)
    } else {
      const note = document.createElement('p')
      note.setAttribute('role', 'status')
      note.textContent = 'This preview needs WebGL 2. You can still open the code.'
      panel.append(note)
    }
    live.append(panel)
    return
  }
  const frame = document.createElement('iframe')
  frame.title = el('name').textContent
  frame.setAttribute('sandbox', 'allow-scripts')
  frame.referrerPolicy = 'no-referrer'
  frame.src = pageLink('./patterns/assets/' + current.dataset.file.slice(0, 2))
  live.append(frame)
}
async function readSource() {
  activeRequest?.abort()
  const request = (activeRequest = new AbortController())
  const button = el('code').querySelector('.ens-copy')
  const message = el('code').querySelector('.manual')
  const sourceUrl = name => {
    const path = './patterns/source/' + name
    return name.endsWith('.html') ? pageLink(path.slice(0, -5)) : path
  }
  const context = [...el('code').querySelectorAll('[data-context]')]
  const sourceFiles = [...file.options].map(option => option.value)
  el('pattern-files').textContent = ''
  for (const item of context) item.disabled = true
  el('code').querySelector('.ens-context label').hidden = true
  el('download').href = sourceUrl(file.value)
  el('download').download = file.value
  message.textContent = ''
  el('snippet').textContent = ''
  button.disabled = true
  delete button.dataset.result
  try {
    const files = await Promise.allSettled(sourceFiles.map(async name => {
      const response = await fetch(sourceUrl(name), { signal: request.signal })
      if (!response.ok) throw Error('Unavailable')
      return response.text()
    }))
    if (request.signal.aborted) return
    const selected = files[sourceFiles.indexOf(file.value)]
    if (selected.status !== 'fulfilled') throw Error('Unavailable')
    el('snippet').textContent = selected.value
    if (files.every(record => record.status === 'fulfilled')) {
      el('pattern-files').textContent = files.map((record, i) => sourceFiles[i] + '\n' + record.value).join('\n\n')
      for (const item of context) item.disabled = false
    } else {
      message.textContent = 'Another file is unavailable. Copy this file or download the others separately.'
    }
    el('snippet').parentNode.scrollTop = 0
    button.disabled = false
  } catch {
    if (!request.signal.aborted)
      message.textContent = 'Couldn’t load the source. Use Download to save the file.'
  }
}
file.onchange = readSource
el('code').addEventListener('ens:copyerror', (e) => {
  if (e.target.dataset.context) return
  el('code').querySelector('.manual').textContent = e.detail.selected
    ? 'Code selected. Use Copy on your device.'
    : 'Select the code and copy it manually.'
})
el('code')
  .querySelector('.ens-copy')
  .addEventListener('click', () => {
    el('code').querySelector('.manual').textContent = ''
  })

function route() {
  const card = cards.find((a) => a.hash === location.hash)
  if (!card) {
    if (stage.open) stage.close()
    return
  }
  current = card
  const data = card.dataset
  const html = data.file.endsWith('.html')
  const active = cards.filter((link) => !link.hidden)
  el('name').textContent = card.querySelector('h2').textContent
  el('next').disabled = el('prev').disabled = active.length < 2
  file.replaceChildren(new Option(html ? 'HTML' : 'React', data.file))
  if (data.art === 'true') file.add(new Option('art.ts', 'art.ts'))
  let instructions = html ? 'Open the HTML file in your browser.' : 'Use this TSX file in a React project.'
  if (data.dependency) instructions += ' Install ' + data.dependency + '.'
  if (data.art === 'true') instructions += ' Save art.ts beside it for the sample artwork.'
  el('info').textContent = instructions
  if (!stage.open) stage.showModal()
  setMode(false)
}
function step(offset) {
  const active = cards.filter((link) => !link.hidden)
  const target = active[(active.indexOf(current) + active.length + offset) % active.length]
  if (target) {
    history.replaceState(null, '', target.hash)
    route()
  }
}
el('prev').onclick = () => step(-1)
el('next').onclick = () => step(1)
el('expand').onclick = () => {
  el('expand').setAttribute('aria-pressed', String(stage.classList.toggle('wide')))
}
el('source').onclick = () => {
  if (el('code').hidden) setMode(true)
}
el('demo').onclick = () => {
  if (live.hidden) setMode(false)
}
el('refresh').onclick = () => setMode(false)
el('close').onclick = () => stage.close()
stage.addEventListener('close', () => {
  if (stage.open) return
  activeRequest?.abort()
  live.replaceChildren()
  el('snippet').textContent = ''
  if (location.hash) history.replaceState(null, '', location.pathname + location.search)
  current?.focus({ preventScroll: true })
})
window.addEventListener('message', (event) => {
  if (event.source === live.firstElementChild?.contentWindow && event.data === 'escape-preview' && stage.open)
    stage.close()
})
window.addEventListener('hashchange', route)
route()
