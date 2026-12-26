const byId = (id) => document.getElementById(id)
const choices = [...document.querySelectorAll('[data-layout]')]
const widths = [...document.querySelectorAll('[data-width]')]
const frame = byId('frame')
const code = byId('layout-code')
const controls = document.querySelector('.ens-devices')

function previewLink(id) {
  return pageLink('./layouts/' + id) + '?' + document.body.dataset.theme
}

function updateTheme() {
  byId('standalone').href = previewLink(frame.dataset.id)
  frame.contentWindow.postMessage({ theme: document.body.dataset.theme }, '*')
}
frame.addEventListener('load', updateTheme)
new MutationObserver(updateTheme).observe(document.body, { attributes: true, attributeFilter: ['data-theme'] })

function choose() {
  const active = choices.find(link => link.hash === location.hash) || choices[0]
  for (const link of choices) link.removeAttribute('aria-current')
  active.setAttribute('aria-current', 'page')
  const id = active.dataset.layout
  byId('description').textContent = active.dataset.description
  byId('filename').textContent = id + '.tsx'
  byId('download').href = './layouts/' + id + '.tsx'
  byId('layout-source').textContent = byId('source-' + id).content.textContent
  code.querySelector('pre').scrollTop = 0
  code.querySelector('.ens-hint').textContent = ''
  document.querySelector('.ens-context label').hidden = true
  if (frame.dataset.id === id) return
  frame.dataset.id = id
  frame.title = active.textContent + ' preview'
  frame.src = previewLink(id)
  byId('standalone').href = frame.src
}
function setCode(show) {
  code.hidden = !show
  frame.hidden = show
  controls.hidden = show
  byId('standalone').hidden = show
  byId('view-code').setAttribute('aria-pressed', String(show))
  byId('view-preview').setAttribute('aria-pressed', String(!show))
}
byId('view-code').onclick = () => setCode(true)
byId('view-preview').onclick = () => setCode(false)
for (const button of widths) {
  button.onclick = () => {
    frame.style.width = button.dataset.width === 'auto' ? '100%' : button.dataset.width + 'px'
    for (const item of widths) item.setAttribute('aria-pressed', String(item === button))
  }
}
window.addEventListener('hashchange', choose)
choose()
