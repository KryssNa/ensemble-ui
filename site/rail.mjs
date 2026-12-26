const paths = {
  home: 'M3 10 12 2l9 8v9q0 2-2 2h-4v-7H9v7H5q-2 0-2-2Z',
  components: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  guide: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  tokens: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  github:
    'M9 22v-3q0-2 1-3C5 16 3 14 3 10q0-2 2-4L4.8 2.5Q7 2.5 9 4q3-.8 6 0 2-1.5 4.2-1.5L19 6q2 2 2 4c0 4-2 6-7 6q1 1 1 3v3M9 20c-5 1-4-3-7-3',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon: 'M21 14a9 9 0 0 1-11-11A9.3 9.3 0 1 0 21 14Z',
}

export const icon = (name) =>
  `<svg class="ens-rail-${name}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`

export function rail(active) {
  const item = (name, label, href) => {
    const attrs = `title="${label}" aria-label="${label}"`
    if (active === 'components' && ['guide', 'tokens'].includes(name)) {
      return `<button type="button" data-ens="open" aria-controls="${name}" ${attrs}>${icon(name)}</button>`
    }
    return `<a href="${href}" ${attrs}${active === name ? ' aria-current="page"' : ''}>${icon(name)}</a>`
  }
  return `<nav class="ens-rail" aria-label="Main">
    <span class="ens-mark" aria-hidden="true"><b></b><b></b><b></b></span>
    ${item('home', 'Home', './index.html')}
    ${item('components', 'Components', './catalog.html#components')}
    ${item('guide', 'Get started', './catalog.html#guide')}
    ${item('tokens', 'Tokens', './catalog.html#tokens')}
    ${item('github', 'GitHub', 'https://github.com/kryssnaa/ensemble-ui')}
    <button type="button" id="theme" aria-label="Switch to light theme" title="Switch to light theme">${icon('sun')}${icon('moon')}</button>
  </nav>`
}

// Keep the tab mark available in downloaded pages and at any hosting subpath.
export function favicon(css) {
  const color = (name) => css.match(new RegExp('--ens-' + name + ':\\s*(#[0-9a-f]+);', 'i'))[1]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="10" fill="${color('bg')}"/><path d="M8 26l4-12m4 18 8-24m4 18 4-12" stroke="${color('ok')}" stroke-linecap="round" stroke-width="5"/></svg>`
  return `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(svg)}">`
}
