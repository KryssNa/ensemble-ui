import { readFileSync, writeFileSync } from 'node:fs'
import { copy } from '../scripts/examples.mjs'
import { pageAssets, rail, favicon } from './rail.mjs'
import { contextControls } from './context.mjs'

const read = (path, encoding = 'utf8') => readFileSync(new URL('../' + path, import.meta.url), encoding)
const { style, typography, runtime } = pageAssets(read)
const { version } = JSON.parse(read('package.json'))
const escape = (str) => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const license = read('THIRD_PARTY.md').split('## Inter')[1].replace(/^-+$/gm, '')

function page(id, title, description, content, script = '') {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
${favicon(style)}
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${description}">
<title>Ensemble UI · ${title}</title>
<!-- Inter${license} -->
<style>${typography}
${style}
${read('site/rail.css')}
${read('scripts/catalog.css')}
${read('site/context.css')}
${read('site/extras.css')}
${id === 'layouts' ? read('site/studio.css') : ''}</style></head>
<body class="ens" data-theme="dark">
<script>try{if(localStorage.getItem('ensemble-theme')==='light')document.body.dataset.theme='light'}catch{}</script>
${rail(id, version)}
<main class="library ens-${id}">
${content}
<footer><span>Ensemble UI · MIT</span><a href="./patterns/LICENSES.txt">Licenses</a></footer>
</main>
<script>(()=>{${runtime}
mount()
})()</script>
<script>${read('site/routes.js')}
${read('site/theme.js')}
${read('site/context.js')}
${script}</script></body></html>`
  writeFileSync(new URL('../docs/' + id + '.html', import.meta.url), html)
}

const layouts = JSON.parse(read('site/layouts.json'))
const device = (size, label, path) => `<button class="utility" data-width="${size}" aria-label="${label}" title="${label}" aria-pressed="${size === 'auto'}"><svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${path}"/></svg></button>`
page('layouts', 'Layouts', 'Try six responsive React layouts, compare grids, export SVG wireframes and rotate live 3D mockups.', `
  <div class="head">
    <div class="total"><h1>Layouts</h1><span id="results">${layouts.length}</span></div>
    ${contextControls('layout')}
  </div>
  <div class="ens-bar">
    <nav class="ens-choices" aria-label="Select layout">
      ${layouts.map(l => `<a href="#${l.id}" data-layout="${l.id}" data-description="${l.description}" data-split="${l.split || ''}" data-stack="${l.stack || 0}">${l.name}</a>`).join('')}
    </nav>
    <div class="view-mode ens-modes" role="group" aria-label="View">
      ${['Preview','Wireframe','3D mockup','Code'].map((name, i) => {
        const mode = ['preview','wireframe','mockup','code'][i]
        return `<button class="utility" aria-pressed="${i === 0}" data-mode="${mode}" id="view-${mode}">${name}</button>`
      }).join('')}
    </div>
  </div>
  <div class="ens-tools" id="layout-tools">
    <div class="view-mode ens-devices" role="group" aria-label="Preview width">
      ${device('auto', 'Full width', 'M2 4h20v13H2zM8 21h8m-4-4v4')}
      ${device('768', 'Tablet', 'M4 2h16v20H4zM11 18h2')}
      ${device('390', 'Phone', 'M6 2h12v20H6zM11 18h2')}
    </div>
    <button class="utility" id="golden" aria-pressed="false" aria-controls="ratios"><span aria-hidden="true">φ</span>Golden ratio</button>
    <div id="rotation" hidden>
      <label for="turn">Rotate</label>
      <input id="turn" type="range" min="-40" max="40" step="1" value="-20">
      <output for="turn" id="angle"></output>
      <button class="utility" id="reset-turn">Reset</button>
    </div>
    <a id="wire-download" hidden download>Download SVG</a>
    <a id="standalone" target="_blank" rel="noopener" aria-label="Open preview in a new tab">Open preview<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5H7m12 0v12"/></svg></a>
  </div>
  <div id="ratios" hidden>
    <strong id="proportions"></strong>
    <span id="explanation"></span>
    <button class="utility" id="compare">Compare 50/50</button>
  </div>
  <div class="ens-canvas">
    <div id="scene">
      <div class="ens-rig">
        <div class="ens-device">
          <div class="ens-case" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <iframe id="frame" title="Layout preview" referrerpolicy="no-referrer"></iframe>
        </div>
        <div class="ens-stand" aria-hidden="true"></div>
      </div>
    </div>
    <div id="wire" tabindex="0" role="region" aria-label="Layout wireframe" hidden><img id="blueprint" alt=""></div>
    <section hidden id="layout-code" aria-label="React source">
      <div class="ens-bar"><strong id="filename"></strong>${copy('Copy code', 'layout-source')}<a class="ens-btn" id="download" download>Download</a></div>
      <div role="status" class="ens-hint"></div>
      <pre tabindex="0"><code id="layout-source"></code></pre>
    </section>
  </div>
  <div class="ens-note"><p id="description" role="status"></p><span>Sample data resets when you switch layouts.</span></div>
  ${layouts.map(l => `<template id="source-${l.id}">${escape(read('docs/layouts/' + l.id + '.tsx'))}</template>`).join('\n')}
`, read('site/wireframe.js') + '\n' + read('site/layouts.js'))

const config = JSON.stringify({ mcpServers: { 'ensemble-ui': {
  command: 'npx', args: ['--yes', '--package=github:KryssNa/ensemble-ui', '--', 'ensemble-ui-mcp'],
} } }, null, 2)
page('agents', 'Agents', 'Connect the read-only MCP server or copy Ensemble UI references for your project.', `
  <div class="head">
    <h1>Agents</h1>
    ${contextControls('library')}
  </div>
  <div hidden id="library-guide">${escape(read('docs/llms.txt'))}</div>
  <div hidden id="agent-guide">${escape(read('docs/AGENTS.md'))}</div>
  <div class="ens-connect">
    <div class="ens-guide">
      <h2>Connect with MCP</h2>
      <p>Let your editor find components, inspect props and retrieve complete examples.</p>
      <ol>
        <li>Use Node.js 22.14 or later.</li>
        <li>Add the <code>ensemble-ui</code> entry to your client’s <code>mcpServers</code> settings.</li>
        <li>Restart the client and try the request below.</li>
      </ol>
      <p class="ens-safe-text">The server runs locally over stdio. It reads the catalog and downloads missing example files from GitHub Pages, checking each file against its saved digest.</p>
    </div>
    <section class="ens-config" aria-labelledby="config-title">
      <div class="ens-bar"><h2 id="config-title">MCP configuration</h2>${copy('Copy config', 'config')}</div>
      <div role="status" class="ens-hint"></div>
      <pre tabindex="0"><code id="config">${escape(config)}</code></pre>
    </section>
  </div>
  <section class="ens-request">
    <div><h2>Try a request</h2>
    <p id="request">Find the inbox layout with search_ensemble, then use get_ensemble to show me its React source and keyboard controls.</p></div>
    ${copy('Copy request', 'request')}
    <div role="status" class="ens-hint"></div>
  </section>
  <section class="ens-files">
    <h2>Project references</h2>
    <a href="./llms.txt"><code>llms.txt</code><span>Installation, components and source links</span><b aria-hidden="true">↗</b></a>
    <a href="./AGENTS.md"><code>AGENTS.md</code><span>Integration steps and checks for coding agents</span><b aria-hidden="true">↗</b></a>
    <a href="./agents-index.json"><code>agents-index.json</code><span>All catalog entries, examples and file hashes</span><b aria-hidden="true">↗</b></a>
  </section>
`)
