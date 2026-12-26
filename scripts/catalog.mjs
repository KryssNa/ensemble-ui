import { contextControls } from '../site/context.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { examples, copy, reactExample } from './examples.mjs'
import { api } from './api.mjs'
import { favicon, rail, pageAssets } from '../site/rail.mjs'

const read = (path, encoding = 'utf8') => readFileSync(new URL('../' + path, import.meta.url), encoding)
const { version } = JSON.parse(read('package.json'))
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const { typography, native, runtime, style } = pageAssets(read)
const paths = {
  guide: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  close: 'M6 6l12 12M18 6 6 18',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list: 'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
  up: 'M12 20V4m-7 7 7-7 7 7',
}
const icon = (name) =>
  `<svg class="icon icon-${name}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`
const source = (label, id, text) => `<div class="snippet">
  <div class="tools">${copy('Copy ' + label, id)}<span class="hint" role="status"></span></div>
  <pre tabindex="0"><code id="${id}">${escape(text)}</code></pre></div>`
const close = `<button type="button" class="utility close" aria-label="Close" autofocus>${icon('close')}</button>`
const order = [
  'Popover',
  'Dropdown',
  'Tooltip',
  'Toast',
  'TrackCard',
  'Tabs',
  'CopyButton',
  'Button',
  'Switch',
  'Field',
  'FAQ',
  'UndoRow',
  'Dialog',
  'Progress',
  'LikeButton',
  'Status',
  'Notice',
  'Skeleton',
  'EmptyState',
]
const groupNames = ['All', 'Overlays', 'Actions', 'Inputs', 'Navigation', 'Feedback', 'Media']
const items = order
  .map((name) => {
    const item = examples.find((e) => e.name === name)
    const [props, guidance] = api[name]
    const choices = ['React', 'HTML', 'API']
    const panels = [
      source('React', name + '-react', reactExample(item)),
      source('HTML', name + '-html', item.markup),
      `<h3>Props and states</h3><p class="props">${escape(props)}</p><h3>Usage and accessibility</h3><p>${escape(guidance)}</p>`,
    ]
    return `<article class="entry" data-group="${item.group}" id="${name}" aria-labelledby="${name}-title">
    <div class="preview"><div class="sample">${item.markup}</div></div>
    <div class="caption"><h2 id="${name}-title"><a href="#${name}">${name}</a>${item.group === 'Overlays' ? '<span class="fresh">New</span>' : ''}</h2><span class="entry-group">${item.group}</span>
    <button class="utility inspect" type="button" aria-label="Code and API for ${name}" aria-haspopup="dialog" aria-controls="${name}-docs">${icon('code')} Code</button></div>
    <dialog class="ens-dialog reference" id="${name}-docs" aria-labelledby="${name}-heading">
      <header><h2 id="${name}-heading">${name}</h2>${close}</header>
      <p>${escape(item.note)}</p>
      ${contextControls('component')}
      <div role="tablist" class="ens-tabs" aria-label="Implementation">${choices.map((label, i) => `<button type="button" class="ens-tab" data-ens="tab" id="${name}-choice-${i}" role="tab" aria-selected="${!i}" aria-controls="${name}-panel-${i}" tabindex="${i ? -1 : 0}">${label}</button>`).join('')}</div>
      ${panels.map((panel, i) => `<div class="ens-panel" id="${name}-panel-${i}" role="tabpanel" aria-labelledby="${name}-choice-${i}" tabindex="0" ${i ? 'hidden' : ''}>${panel}</div>`).join('')}
    </dialog>
  </article>`
  })
  .join('\n')
const setup = `<link rel="stylesheet" href="./src/style.css">
<div class="ens" data-theme="dark">
  <!-- Paste one HTML example here. -->
</div>
<script type="module">
  import { mount } from './src/kit.js'
  mount()
</script>`
const tokenRows = (block) => [...block.matchAll(/(--ens-[\w-]+):\s*([^;]+);/g)].map((m) => m.slice(1))
const [dark, light] = [...style.matchAll(/^\.ens(?:\[data-theme="light"\])?\s*\{([^}]+)\}/gm)].map((m) =>
  tokenRows(m[1]),
)
const overrides = new Map(light)
function tokenValue(value, label) {
  const swatch = /^(?:#|rgb)/.test(value)
    ? `<i aria-hidden="true" style="background:${escape(value)}"></i>`
    : ''
  return `<span>${swatch}${label}${escape(value)}</span>`
}
const tokens = dark
  .map(([key, value]) => {
    const lightValue = overrides.get(key)
    const id = 'var' + key
    const values =
      tokenValue(value, lightValue ? 'Dark ' : '') + (lightValue ? tokenValue(lightValue, 'Light ') : '')
    return `<div class="token" data-key="${key}">
    <div><code id="${id}">var(${key})</code><div class="values">${values}</div></div>
    <div class="tools">${copy('Copy', id).replace('<button ', `<button aria-label="Copy ${key}" `)}<span class="hint" role="status"></span></div>
  </div>`
  })
  .join('\n')
const section = (label, content) => `<details class="part"><summary>${label}</summary>${content}</details>`
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${favicon(style)}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta name="description" content="Try portable React and HTML controls, explore their APIs and copy examples offline.">
<title>Ensemble UI · Component catalog</title>
<style>
${typography}
${style}
${read('site/rail.css')}
${read('scripts/catalog.css')}
${read('site/context.css')}
</style>
</head>
<body class="ens" data-theme="dark">
<div id="components"></div>
${rail('components', version)}
<div class="library" id="top">
  <main>
    <div class="head"><div class="total"><h1>Components</h1><span id="results" role="status">${examples.length}</span></div>
    <label class="search">${icon('search')}<input class="ens-field" type="search" aria-label="Search components" placeholder="Search components" id="search"><kbd>/</kbd></label></div>
    <div class="filters">
      <div class="groups" role="group" aria-label="Filter by category">${groupNames.map((x) => `<button type="button" class="utility" data-filter="${x}" aria-pressed="${x === 'All'}">${x}</button>`).join('')}</div>
      <select id="category" class="ens-field" aria-label="Category">${groupNames.map((x) => `<option>${x}</option>`).join('')}</select>

      <div class="view-mode" role="group" aria-label="Layout">
        <button class="utility" data-view="grid" title="Grid view" aria-label="Grid view" aria-pressed="true">${icon('grid')}</button>
        <button class="utility" data-view="list" title="List view" aria-label="List view" aria-pressed="false">${icon('list')}</button>
      </div>
    </div>
    <a class="gallery-link" href="./patterns"><span>Patterns</span> Explore 75 interactive examples ${icon('up')}</a>
    <div class="grid">${items}</div>
    <div id="none" class="ens-empty ens-stack" hidden><h2>No matching components</h2><p>Try another name or clear both filters.</p><button type="button" class="ens-btn" id="clear">Show all</button></div>
  </main>
  <footer><span>Ensemble UI · MIT</span><a href="#top">Back to top ${icon('up')}</a></footer>
</div>
<dialog class="ens-dialog reference" id="guide" aria-labelledby="getting">
  <header><h2 id="getting">Get started</h2>${close}</header>
  <p>Press / to search. Choose Code to see React, HTML and API details.</p>
  <h3>React and Next.js</h3>
  <p>Install from GitHub in your app directory. Use React 18 or 19. For Next.js App Router keep interactive examples in a client component.</p>
  ${source('install', 'install', `npm install github:KryssNa/ensemble-ui`)}
  <p>Import the stylesheet once. Share one Theme around a group of components. Examples manage local state. Connect your own storage and server actions.</p>
  <h3>Plain HTML</h3>
  <p>Save both files in src and serve the page on localhost or HTTPS. Use unique IDs for repeated examples and update their references. Mount once per subtree.</p>
  ${section('HTML setup', source('setup', 'setup', setup))}
  ${section('style.css', source('CSS', 'base-css', style))}
  ${section('kit.js', source('JS', 'base-js', native))}
  ${section('Licenses and credits', '<pre tabindex="0">' + escape(read('LICENSE') + '\n' + read('THIRD_PARTY.md')) + '</pre>')}
</dialog>
<dialog class="ens-dialog reference" id="tokens" aria-labelledby="foundation">
  <header><h2 id="foundation">Theme and tokens</h2>${close}</header>
  <p>Theme accepts children, theme (dark by default or light), className and style. Override variables on your own wrapper. In HTML, add your class alongside ens and set data-theme.</p>
  ${source('theme', 'theme-code', '<Theme theme="light" className="portfolio">…</Theme>\n\n/* In your CSS */\n.ens.portfolio { --ens-card: var(--ens-radius); }')}
  <h3>CSS variables</h3>
  <input type="search" class="ens-field" id="find-token" placeholder="Find a token" aria-label="Find a token">
  <p id="token-empty" role="status" hidden>No matching tokens. Try a shorter name.</p>
  ${tokens}
</dialog>
<script>
(() => {
${runtime}
${read('site/routes.js')}
${read('scripts/catalog-browser.js')}
${read('site/context.js')}
})()
</script>
</body>
</html>`
writeFileSync(new URL('../docs/catalog.html', import.meta.url), html)
console.log('Built ' + examples.length + ' examples in docs/catalog.html')
