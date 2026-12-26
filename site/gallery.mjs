import { contextControls } from './context.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import { favicon, rail, pageAssets } from './rail.mjs'
import { copy } from '../scripts/examples.mjs'

const read = (name, encoding = 'utf8') => readFileSync(new URL('../' + name, import.meta.url), encoding)
const { typography, style, runtime } = pageAssets(read)
const { version } = JSON.parse(read('package.json'))
const rows = JSON.parse(read('site/patterns.json'))
const groups = ['All', ...new Set(rows.map((row) => row[2]))]
const paths = {
  close: 'M6 6l12 12M6 18 18 6',
  next: 'm9 6 6 6-6 6',
  prev: 'm15 6-6 6 6 6',
  refresh: 'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  arrow: 'M5 19 19 5H7m12 0v12',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
}
const icon = (key) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`
const control = (key, label) =>
  `<button id="${key}" class="utility" aria-label="${label}" title="${label}">${icon(key)}</button>`
const cards = rows
  .map(([file, title, category], i) => {
    const src = read('docs/patterns/source/' + file)
    const id = file.slice(0, 2)
    const deps = /from\s*['"]three[/'"]/.test(src)
      ? 'three'
      : src.includes('framer-motion')
        ? 'framer-motion'
        : ''
    const helper = /from\s*['"]\.\/art['"]/.test(src)
    return `<a class="pattern" href="#${file.split('.')[0]}" data-file="${file}" data-kind="${category}" data-dependency="${deps}" data-art="${helper}" aria-haspopup="dialog">
    <div class="poster"><img src="./patterns/thumbs/${id}.webp" alt="" width="480" height="320" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async"></div>
    <h2>${title}${icon('arrow')}</h2>
    <span>${category} · ${deps === 'three' ? 'WebGL' : file.endsWith('html') ? 'HTML' : 'React'}</span>
  </a>`
  })
  .join('\n')
const html = `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
${favicon(style)}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Explore 75 interactive patterns. Preview a scene, inspect its source and reuse it in your own project.">
<title>Ensemble UI · Patterns</title>
<style>${typography}
${style}
${read('site/rail.css')}
${read('scripts/catalog.css')}
${read('site/gallery.css')}
${read('site/context.css')}</style></head>
<body class="ens" data-theme="dark">
<script>try{if(localStorage.getItem('ensemble-theme')==='light')document.body.dataset.theme='light'}catch{}</script>
${rail('patterns', version)}
<main class="library gallery">
  <div class="head"><div class="total"><h1>Patterns</h1><span id="results" role="status">${rows.length}</span></div>
  <label class="search">${icon('search')}<input type="search" id="search" class="ens-field" placeholder="Search patterns" aria-label="Search patterns"><kbd>/</kbd></label></div>
  <div class="filters">
    <div class="groups" role="group" aria-label="Filter patterns">${groups.map((g, i) => `<button type="button" class="utility" data-filter="${g}" aria-pressed="${i === 0}">${g}</button>`).join('')}</div>
    <select id="category" aria-label="Category" class="ens-field">${groups.map((g) => `<option>${g}</option>`).join('')}</select>
  </div>
  <div class="pattern-grid">${cards}</div>
  <div id="none" class="ens-empty ens-stack" hidden><h2>No matching patterns</h2><button id="clear" class="ens-btn">Show all</button></div>
  <footer><span>74 adaptations from the <a href="https://github.com/madewithcue/cuedesign/tree/e8f5723d029c631cf0cfb867841a85a8b5b90240">free Cue collection</a> and one original.</span><a href="./patterns/LICENSES.txt">Licenses</a></footer>
</main>
<dialog id="stage" class="ens-dialog" aria-labelledby="name">
  <header class="viewer-head">
    <div class="stepper">${control('prev', 'Previous pattern')}${control('next', 'Next pattern')}</div>
    <h2 id="name"></h2>
    <div class="switcher" role="group" aria-label="View"><button class="utility" id="demo" aria-pressed="true">Preview</button><button class="utility" id="source" aria-pressed="false">Code</button></div>
    ${control('refresh', 'Restart preview')}${control('expand', 'Toggle full screen')}${control('close', 'Close pattern')}
  </header>
  <div id="live"></div>
  <section id="code" hidden aria-label="Pattern source">
    <div class="files"><select class="ens-field" aria-label="Source file" id="file"></select>
      ${copy('Copy code', 'snippet')}<a id="download" class="ens-btn" download>Download</a></div>
    ${contextControls('pattern')}<div hidden id="pattern-files"></div>
    <p id="info"></p><div class="manual" role="status"></div>
    <pre tabindex="0"><code id="snippet"></code></pre>
  </section>
</dialog>
<script>(()=>{${runtime}
mount()
})()</script>
<script>${read('site/routes.js')}
${read('site/theme.js')}
${read('site/context.js')}
${read('site/gallery.js')}</script></body></html>`
writeFileSync(new URL('../docs/patterns.html', import.meta.url), html)
