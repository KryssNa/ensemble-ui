import { readFileSync, writeFileSync } from 'node:fs'
import { examples, copy, reactExample } from './examples.mjs'
import { api } from './api.mjs'

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const { version } = JSON.parse(read('package.json'))
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const runtime = read('src/kit.js').replace(/^export /gm, '')
const style = read('src/style.css')
const paths = {
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon: 'M21 14a9 9 0 0 1-11-11A9.3 9.3 0 1 0 21 14Z',
  guide: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  tokens: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  close: 'M6 6l12 12M18 6 6 18',
  up: 'M12 20V4m-7 7 7-7 7 7',
}
const icon = (name) =>
  `<svg class="icon icon-${name}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`
const source = (label, id, text) => `<div class="snippet">
  <div class="tools">${copy('Copy ' + label, id)}<span class="hint" role="status"></span></div>
  <pre tabindex="0"><code id="${id}">${escape(text)}</code></pre></div>`
const close = `<button type="button" class="utility close" aria-label="Close" autofocus>${icon('close')}</button>`
const order = [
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
const groupNames = ['All', 'Actions', 'Inputs', 'Navigation', 'Feedback', 'Media']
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
    <div class="caption"><h2 id="${name}-title"><a href="#${name}">${name}</a></h2>
    <button class="utility inspect" type="button" aria-label="Code and API for ${name}" aria-haspopup="dialog" aria-controls="${name}-docs">${icon('code')} Code</button></div>
    <dialog class="ens-dialog reference" id="${name}-docs" aria-labelledby="${name}-heading">
      <header><h2 id="${name}-heading">${name}</h2>${close}</header>
      <p>${escape(item.note)}</p>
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
const tokens = dark
  .map(
    ([key, value]) =>
      `<div class="token"><code>${key}</code><span>${value}</span>${overrides.has(key) ? `<span>${overrides.get(key)}</span>` : ''}</div>`,
  )
  .join('')
const section = (label, content) => `<details class="part"><summary>${label}</summary>${content}</details>`
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<meta name="description" content="Try portable React and HTML controls, explore their APIs and copy examples offline.">
<title>Ensemble UI · Component catalog</title>
<style>
${style}
${read('scripts/catalog.css')}
</style>
</head>
<body class="ens" data-theme="dark">
<div class="library" id="top">
  <header class="mast">
    <div class="brand"><span class="mark" aria-hidden="true"><b></b><b></b><b></b></span>Ensemble UI <span class="version">v${version}</span></div>
    <nav aria-label="Resources">
      <button type="button" class="utility" aria-label="Get started" title="Get started" aria-haspopup="dialog" data-ens="open" aria-controls="guide">${icon('guide')}<span>Get started</span></button>
      <button type="button" class="utility" aria-label="Tokens" title="Tokens" aria-haspopup="dialog" data-ens="open" aria-controls="tokens">${icon('tokens')}<span>Tokens</span></button>
      <button type="button" class="utility" id="theme" title="Light theme" aria-label="Light theme">${icon('sun')}${icon('moon')}</button>
    </nav>
  </header>
  <main>
    <div class="head"><h1>Components</h1><span id="results" role="status">${examples.length}</span></div>
    <div class="filters">
      <div class="groups" role="group" aria-label="Filter by category">${groupNames.map((x) => `<button type="button" class="utility" data-filter="${x}" aria-pressed="${x === 'All'}">${x}</button>`).join('')}</div>
      <select id="category" class="ens-field" aria-label="Category">${groupNames.map((x) => `<option>${x}</option>`).join('')}</select>
      <label class="search">${icon('search')}<input class="ens-field" type="search" aria-label="Search components" placeholder="Search components" id="search"><kbd>/</kbd></label>
    </div>
    <div class="grid">${items}</div>
    <div id="none" class="ens-empty ens-stack" hidden><h2>No matching components</h2><p>Try another name or clear both filters.</p><button type="button" class="ens-btn" id="clear">Show all</button></div>
  </main>
  <footer><span>Ensemble UI · MIT</span><a href="#top">Back to top ${icon('up')}</a></footer>
</div>
<dialog class="ens-dialog reference" id="guide" aria-labelledby="getting">
  <header><h2 id="getting">Get started</h2>${close}</header>
  <p>Open Code on a card for React, HTML and API details. Press / to search or use a component name to link directly to it.</p>
  <h3>React and Next.js</h3>
  <p>Install the archive from your app directory. Adjust the path to your download. Use React 18 or 19. For Next.js App Router keep interactive examples in a client component.</p>
  ${source('install', 'install', `npm install ./ensemble-ui-${version}.tgz`)}
  <p>Import the stylesheet once. Share one Theme around a group of components. Examples manage local state. Connect your own storage and server actions.</p>
  <h3>Plain HTML</h3>
  <p>Save both files in src and serve the page on localhost or HTTPS. Use unique IDs for repeated examples and update their references. Mount once per subtree.</p>
  ${section('HTML setup', source('setup', 'setup', setup))}
  ${section('style.css', source('CSS', 'base-css', style))}
  ${section('kit.js', source('JS', 'base-js', read('src/kit.js')))}
  ${section('Licenses and credits', '<pre tabindex="0">' + escape(read('LICENSE') + '\n' + read('THIRD_PARTY.md')) + '</pre>')}
</dialog>
<dialog class="ens-dialog reference" id="tokens" aria-labelledby="foundation">
  <header><h2 id="foundation">Theme and tokens</h2>${close}</header>
  <p>Theme accepts children, theme (dark by default or light), className and style. Override variables on your own wrapper. In HTML, add your class alongside ens and set data-theme.</p>
  ${source('theme', 'theme-code', '<Theme theme="light" className="portfolio">…</Theme>\n\n/* In your CSS */\n.ens.portfolio { --ens-card: var(--ens-radius); }')}
  <h3>Default values</h3><p>Where values differ, dark comes first and light second.</p>${tokens}
</dialog>
<script>
(() => {
${runtime}
${read('scripts/catalog-browser.js')}
})()
</script>
</body>
</html>`
writeFileSync(new URL('../docs/index.html', import.meta.url), html)
console.log('Built ' + examples.length + ' examples in docs/index.html')
