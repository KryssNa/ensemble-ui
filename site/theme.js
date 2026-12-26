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
