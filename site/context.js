// Prepare the payload synchronously so the clipboard write stays in the user gesture.
function referenceText(group, forAgent) {
  const base = 'https://kryssna.github.io/ensemble-ui/'
  const kind = group.dataset.kind
  const byId = (id) => document.getElementById(id).textContent
  if (kind === 'library') return byId(forAgent ? 'agent-guide' : 'library-guide')
  const parts = []
  if (kind === 'component') {
    const doc = group.closest('.reference')
    const name = doc.querySelector('h2').textContent
    const selected = doc.querySelector('[role=tab][aria-selected=true]').textContent
    const api = [...doc.querySelectorAll('[role=tabpanel]:last-of-type p')].map(p => p.textContent)
    parts.push(name + ' · ' + base + 'catalog#' + name, doc.querySelector('p').textContent, ...api)
    if (selected !== 'HTML') parts.push(byId(name + '-react'))
    if (selected !== 'React') parts.push('Wrap in .ens, import ensemble-ui/style.css and call mount(root) from ensemble-ui.', byId(name + '-html'))
  } else if (kind === 'pattern') {
    parts.push(byId('name') + ' · ' + base + 'patterns' + location.hash, byId('info'),
      byId('pattern-files'), 'Licenses: ' + base + 'patterns/LICENSES.txt')
  } else {
    const link = document.querySelector('[data-layout][aria-current]')
    parts.push(link.textContent.trim() + ' · ' + base + 'layouts' + (link.dataset.query || '') + link.hash,
      byId('description'), byId('layout-source'))
  }
  if (kind !== 'pattern') parts.splice(1, 0, 'Install with npm install github:KryssNa/ensemble-ui.')
  if (forAgent) parts.unshift('Integrate this example into the existing app. Inspect its dependencies and reuse existing controls. Replace sample data and actions with project state. Keep styles scoped and retain license notices. Verify keyboard navigation, both themes, reduced motion and mobile layout. Run the project’s type checks and tests.')
  return parts.join('\n\n')
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-context]')
  if (!button) return
  const group = button.closest('.ens-context')
  group.querySelector('label').hidden = true
  button.dataset.text = referenceText(group, button.dataset.context === 'agent')
}, true)

document.addEventListener('ens:copyerror', (event) => {
  const group = event.target.closest('.ens-context')
  if (!group) return
  const text = group.querySelector('textarea')
  text.value = event.detail.text
  text.parentElement.hidden = false
  text.focus()
  text.select()
})

document.addEventListener('ens:copyerror', (event) => {
  if (event.target.dataset.context) return
  const hint = event.target.closest('.ens-config,.ens-request,#layout-code')?.querySelector('.ens-hint')
  if (hint) hint.textContent = event.detail.selected ? 'Text selected. Use Copy on your device.' : 'Select and copy the text manually.'
})
