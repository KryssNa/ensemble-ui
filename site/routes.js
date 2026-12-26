// Pages serves extensionless URLs. A downloaded site still needs the actual files.
function pageLink(path) {
  if (location.protocol !== 'file:') return path
  return path.replace(/^\.\/([^?#]*)/, (_, name) => './' + (name || 'index') + '.html')
}

if (location.protocol === 'file:') {
  for (const element of document.querySelectorAll('a[href^="./"],form[action^="./"]')) {
    const attr = element.tagName === 'A' ? 'href' : 'action'
    const value = element.getAttribute(attr)
    if (/^\.\/(?:catalog|patterns|layouts|agents|studio)?(?:[?#]|$)/.test(value)) {
      element.setAttribute(attr, pageLink(value))
    }
  }
} else if (/^https?:$/.test(location.protocol) && location.pathname.endsWith('.html')) {
  const url = new URL(location.href)
  url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '')
  history.replaceState(history.state, '', url)
}
