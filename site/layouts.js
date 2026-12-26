const byId = (id) => document.getElementById(id)
const choices = [...document.querySelectorAll('[data-layout]')]
const widths = [...document.querySelectorAll('[data-width]')]
const modes = [...document.querySelectorAll('button[data-mode]')]
const canvas = document.querySelector('.ens-canvas')
const scene = byId('scene')
const frame = byId('frame')
const code = byId('layout-code')
const turn = byId('turn')
const params = new URLSearchParams(location.search)
let mode = modes.find(b => b.dataset.mode === params.get('view'))?.dataset.mode || 'preview'
let device = widths.find(b => b.dataset.width === params.get('width'))?.dataset.width
let guides = params.get('guides') === '1'
let equal = params.get('compare') === 'equal'
let active
let svgUrl

function previewLink(id) {
  return pageLink('./layouts/' + id) + '?' + document.body.dataset.theme
}

function settings() {
  // Only link to shareable view settings, never include unrelated parameters in copied prompts.
  const query = new URLSearchParams()
  if (mode !== 'preview') query.set('view', mode)
  if (device) query.set('width', device)
  if (guides) query.set('guides', '1')
  if (guides && equal) query.set('compare', 'equal')
  return query
}

function syncFrame() {
  const theme = document.body.dataset.theme
  byId('standalone').href = previewLink(active.dataset.layout)
  frame.contentWindow.postMessage({ theme, guides: guides && !!active.dataset.split, equal: guides && equal }, '*')
}

function rotate() {
  const angle = turn.value + '°'
  scene.style.setProperty('--ens-yaw', turn.value + 'deg')
  byId('angle').textContent = angle
  turn.setAttribute('aria-valuetext', angle)
}

function refresh() {
  const { layout, split, stack } = active.dataset
  const mock = mode === 'mockup'
  const wire = mode === 'wireframe'
  const size = device || (mock && canvas.clientWidth < 600 ? '390' : 'auto')
  const width = mock ? (Number(size) || 1180) : Math.min(Number(size) || Infinity, canvas.clientWidth)
  const stacked = width <= Number(stack)
  const show = guides && !!split
  const compare = show && !stacked && equal
  const ratio = compare ? '50% / 50%' : split === 'wide' ? '61.8% / 38.2%' : '38.2% / 61.8%'
  const query = settings()
  active.dataset.query = query.size ? '?' + query : ''
  for (const button of modes) button.setAttribute('aria-pressed', button.dataset.mode === mode)
  for (const button of widths) button.setAttribute('aria-pressed', button.dataset.width === size)
  code.hidden = mode !== 'code'
  scene.hidden = wire || !code.hidden
  byId('layout-tools').hidden = !code.hidden
  byId('wire').hidden = !wire
  byId('wire-download').hidden = !wire
  byId('standalone').hidden = wire
  byId('rotation').hidden = !mock
  byId('golden').hidden = !split
  byId('golden').setAttribute('aria-pressed', show)
  byId('ratios').hidden = !show || !code.hidden
  byId('compare').hidden = stacked
  byId('compare').textContent = compare ? 'Restore golden ratio' : 'Compare 50/50'
  byId('proportions').textContent = stacked ? 'Single column' : ratio
  byId('explanation').textContent = stacked
    ? 'The split returns above ' + stack + ' px. Try a desktop mockup.'
    : compare ? 'Both columns now have the same width.' : 'The wider column is 1.618 times the narrower one, excluding the gap.'
  scene.dataset.view = mode
  scene.dataset.device = size
  scene.style.setProperty('--ens-screen-w', width + 'px')
  if (mock) {
    const desktop = size === 'auto'
    const height = desktop ? 740 : size === '768' ? 1024 : 812
    const scale = Math.min(canvas.clientWidth / (width + 60), canvas.clientHeight / (height + (desktop ? 208 : 60))) * .87
    scene.style.setProperty('--ens-screen-h', height + 'px')
    scene.style.setProperty('--ens-scale', scale)
  }
  if (svgUrl) URL.revokeObjectURL(svgUrl)
  svgUrl = null
  if (wire) {
    const name = active.textContent.trim()
    const svg = drawWireframe(layout, name, width, stacked, split, show, compare)
    svgUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    byId('blueprint').alt = name + ' wireframe, ' + width + ' pixels wide' + (show && !stacked ? ', ' + ratio : '')
    byId('blueprint').src = svgUrl
    byId('wire-download').href = svgUrl
    byId('wire-download').download = 'ensemble-' + layout + '-' + width + '.svg'
  }
  syncFrame()
}

function update() {
  refresh()
  if (location.protocol === 'file:') return
  const url = new URL(location.href)
  const query = settings()
  for (const key of ['view','width','guides','compare']) {
    if (query.has(key)) url.searchParams.set(key, query.get(key))
    else url.searchParams.delete(key)
  }
  history.replaceState(history.state, '', url)
}

function choose() {
  active = choices.find(link => link.hash === location.hash) || choices[0]
  for (const link of choices) link.removeAttribute('aria-current')
  active.setAttribute('aria-current', 'page')
  const id = active.dataset.layout
  byId('description').textContent = active.dataset.description
  byId('filename').textContent = id + '.tsx'
  byId('download').href = './layouts/' + id + '.tsx'
  byId('layout-source').textContent = byId('source-' + id).content.textContent
  code.querySelector('pre').scrollTop = 0
  byId('wire').scrollTop = 0
  code.querySelector('.ens-hint').textContent = ''
  document.querySelector('.ens-context label').hidden = true
  if (frame.dataset.id !== id) {
    frame.dataset.id = id
    frame.title = active.textContent + ' preview'
    frame.src = previewLink(id)
  }
  refresh()
}

for (const button of modes) button.onclick = () => { mode = button.dataset.mode; update() }
for (const button of widths) button.onclick = () => { device = button.dataset.width; update() }
byId('golden').onclick = () => { guides = !guides; equal = false; update() }
byId('compare').onclick = () => { equal = !equal; update() }
turn.oninput = rotate
byId('reset-turn').onclick = () => { turn.value = turn.defaultValue; rotate() }
window.addEventListener('hashchange', choose)
frame.addEventListener('load', syncFrame)
new MutationObserver(refresh).observe(document.body, { attributes: true, attributeFilter: ['data-theme'] })
new ResizeObserver(refresh).observe(canvas)
rotate()
choose()
