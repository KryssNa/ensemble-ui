import React from 'react'
import layouts from './layouts.json'
import patterns from './patterns.json'
import { Button } from '../src/react.js'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync, writeFileSync } from 'node:fs'
import { examples } from '../scripts/examples.mjs'
import { favicon, rail, pageAssets } from './rail.mjs'

const read = (path) => readFileSync(path, 'utf8')
const { version } = JSON.parse(read('../package.json'))
const symbols = {
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  link: 'M6 18 18 6H7m11 0v11',
}

function Icon({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={symbols[name]} />
    </svg>
  )
}

function Search() {
  const entries = [
    ...examples,
    { name: 'Theme', group: 'Tokens' },
    ...layouts.map(({ id, name }) => ({ name, group: 'Layouts', href: './layouts#' + id })),
    { name: 'Golden ratio', group: 'Layouts', href: './layouts?guides=1#edition' },
    { name: 'Wireframes', group: 'Layouts', href: './layouts?view=wireframe#journal' },
    { name: '3D mockups', group: 'Layouts', href: './layouts?view=mockup#edition' },
    { name: 'Architecture studio · Preview and inquiry', group: 'Services', href: './studio' },
    { name: 'Meridian Park · 3D apartment walkthrough', group: 'Services', href: './studio#park' },
    { name: 'Northbank · 3D SCADA walkthrough', group: 'Services', href: './studio#northbank' },
    { name: 'Agents', group: 'MCP · LLMs', href: './agents' },
    ...patterns.map(([file, name, group]) => ({ name, group: 'Patterns · ' + group, file })),
  ]
  return (
    <form className="ens-finder" action="./catalog#components" role="search">
      <Icon name="search" />
      <input
        type="text"
        name="q"
        placeholder="Search the library"
        aria-label="Search components"
        role="combobox"
        aria-expanded="false"
        aria-controls="matches"
        aria-autocomplete="list"
        autoComplete="off"
        spellCheck="false"
        aria-keyshortcuts="/"
      />
      <kbd>/</kbd>
      <Button type="submit" kind="secondary" aria-label="Search">
        <Icon name="arrow" />
      </Button>
      <div className="ens-matches" hidden>
        <div id="matches" role="listbox" aria-label="Components">
          {entries.map(({ name, group, file, href }) => (
            <a
              key={file || href || name}
              href={href || (
                file
                  ? './patterns#' + file.split('.')[0]
                  : './catalog#' + (name === 'Theme' ? 'tokens' : name)
              )}
              id={'option-' + (file || (href && name.replaceAll(' ', '-')) || name)}
              role="option"
              tabIndex={-1}
              aria-selected="false"
            >
              {name}
              <span>{group}</span>
            </a>
          ))}
        </div>
        <p hidden role="status">
          No matches. Try another name.
        </p>
      </div>
    </form>
  )
}

function Sculpture() {
  // Project a series of rounded glass fins along a twisting curve.
  const fins = Array.from({ length: 44 }, (_, index) => {
    const t = index / 43
    const angle = t * Math.PI * 2
    const x = 54 + 493 * t
    const y = 206 - 39 * Math.sin(angle - 0.42)
    const lift = Math.sin(t * Math.PI)
    const height = 76 + 182 * lift + 47 * Math.sin(2 * angle - 1.25) * lift
    const tilt = 21 + 23 * Math.cos(angle + 0.35)
    const width = 32 + 15 * Math.cos(angle - 0.5)
    return (
      <g key={index} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(1)})`}>
        <rect
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          rx={width / 2}
          fill="url(#facet)"
          stroke="url(#rim)"
          strokeWidth="1.4"
        />
        <rect
          x={-width / 2 + 3}
          y={-height / 2 + 3}
          width={width - 6}
          height={height - 6}
          rx={width / 2 - 3}
          fill="none"
          stroke="url(#edge)"
          strokeWidth="1"
        />
      </g>
    )
  })
  return (
    <svg className="ens-sculpture" aria-hidden="true" viewBox="0 0 610 410">
      <defs>
        <linearGradient id="facet" x1="0" x2="1" y1="0" y2=".24">
          <stop stopColor="var(--art-light)" />
          <stop offset=".09" stopColor="var(--art-mid)" />
          <stop offset=".32" stopColor="var(--art-deep)" stopOpacity=".85" />
          <stop offset=".8" stopColor="var(--art-ink)" stopOpacity=".96" />
          <stop offset="1" stopColor="var(--art-mid)" />
        </linearGradient>
        <linearGradient id="rim" x1="0" x2=".25" y1="0" y2="1">
          <stop stopColor="var(--art-light)" />
          <stop offset=".44" stopColor="var(--art-mid)" stopOpacity=".4" />
          <stop offset=".72" stopColor="var(--art-deep)" />
          <stop offset="1" stopColor="var(--art-light)" />
        </linearGradient>
        <linearGradient id="edge" x1="0" x2=".5" y1="0" y2="1">
          <stop stopColor="var(--art-light)" />
          <stop offset=".2" stopColor="var(--art-light)" stopOpacity="0" />
          <stop offset=".85" stopColor="var(--art-mid)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--art-mid)" />
        </linearGradient>
      </defs>
      {fins}
    </svg>
  )
}

function Home() {
  const featured = examples.filter(({ group }) => group === 'Overlays')
  return (
    <main className="ens-home">
      <section className="ens-hero" aria-labelledby="library-name">
        <div className="ens-intro">
          <h1 id="library-name">
            Ensemble <span>UI</span>
          </h1>
          <p>
            {examples.length} components, {layouts.length} layouts and {patterns.length} interactive patterns for React and HTML.
          </p>
          <Search />
          <nav className="ens-studies" aria-label="Layout tools">
            <a href="./layouts?guides=1#edition">Golden ratio</a>
            <a href="./layouts?view=wireframe#journal">Wireframes</a>
            <a href="./layouts?view=mockup#edition">3D mockups</a>
            <a href="./studio">Architecture studio <Icon name="arrow" /></a>
          </nav>
        </div>
        <Sculpture />
      </section>
      <section className="ens-feature ens-picks" aria-labelledby="patterns">
        <div className="ens-titlebar">
          <h2 id="patterns">Featured patterns</h2>
          <a href="./patterns">
            All {patterns.length} <Icon name="arrow" />
          </a>
        </div>
        <div className="ens-demos">
          {[3, 7, 67, 57].map((id) => {
            const [file, name] = patterns[id - 1]
            return (
              <a className="ens-pick" key={file} href={'./patterns#' + file.split('.')[0]}>
                <img
                  src={
                    'data:image/webp;base64,' +
                    readFileSync('../docs/patterns/thumbs/' + file.slice(0, 2) + '.webp', 'base64')
                  }
                  alt=""
                  width="480"
                  height="320"
                  loading="lazy"
                />
                <span>
                  {name} <Icon name="link" />
                </span>
              </a>
            )
          })}
        </div>
      </section>
      <section className="ens-feature" aria-labelledby="overlays">
        <div className="ens-titlebar">
          <h2 id="overlays">Overlays</h2>
          <a href="./catalog#components">
            All components <Icon name="arrow" />
          </a>
        </div>
        <div className="ens-demos">
          {featured.map(({ name, markup }) => (
            <article key={name} className="ens-demo">
              <div className="ens-face" dangerouslySetInnerHTML={{ __html: markup }} />
              <a href={'./catalog#' + name}>
                {name}
                <Icon name="link" />
              </a>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

const { typography, runtime, style } = pageAssets((path, encoding = 'utf8') =>
  readFileSync('../' + path, encoding),
)
const license = read('../THIRD_PARTY.md').split('## Inter')[1].replace(/^-+$/gm, '')
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${favicon(style)}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ensemble UI · Component library</title>
<meta name="description" content="Browse ${examples.length} UI controls and Theme with live demos and copyable React and HTML examples.">
<!-- Inter${license} -->
<style>${typography}
${style}\n${read('rail.css')}\n${read('home.css')}</style>
</head>
<body class="ens" data-theme="dark">
<script>try { if (localStorage.getItem('ensemble-theme') === 'light') document.body.dataset.theme = 'light' } catch {}</script>
${rail('home', version)}
${renderToStaticMarkup(<Home />)}
<script>(() => {
${runtime}
mount()
})()</script>
<script>${read('routes.js')}
${read('theme.js')}
${read('home.js')}</script>
</body>
</html>
`
writeFileSync('../docs/index.html', html)
