import React from 'react'
import { Button } from '../src/react.js'
import { renderToStaticMarkup } from 'react-dom/server'
import { readFileSync, writeFileSync } from 'node:fs'
import { examples } from '../scripts/examples.mjs'
import { favicon, rail } from './rail.mjs'

const read = (path) => readFileSync(path, 'utf8')
const { version } = JSON.parse(read('../package.json'))
const symbols = {
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  link: 'M6 18 18 6H7m11 0v11',
  components: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  guide: 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  tokens: 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  Popover: 'M3 4h18v12h-7l-4 4v-4H3zM7 9h10',
  Dropdown: 'M3 4h18v16H3zM7 9h4m3 0 2 2 2-2M7 15h4',
  Tooltip: 'M3 3h18v10h-7l-2 2-2-2H3zM7 8h10M11 20h2',
  Toast: 'M2 5h20v14H2zM6 12l2 2 3-4m3 2h4',
}

function Icon({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={symbols[name]} />
    </svg>
  )
}

function Search() {
  const entries = [...examples, { name: 'Theme', group: 'Tokens' }]
  return (
    <form className="ens-finder" action="./catalog.html#components" role="search">
      <Icon name="search" />
      <input
        type="text"
        name="q"
        placeholder="Search components"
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
          {entries.map(({ name, group }) => (
            <a
              key={name}
              href={'./catalog.html#' + (name === 'Theme' ? 'tokens' : name)}
              id={'option-' + name}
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

function Wave() {
  // Interpolate the control points of a twisted ribbon.
  return (
    <svg className="ens-wave" aria-hidden="true" viewBox="0 -42 540 252" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ink">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset=".35" stopColor="currentColor" />
          <stop offset=".74" stopColor="var(--ens-fg)" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#ink)">
        {Array.from({ length: 46 }, (_, i) => {
          const t = i / 45
          return (
            <path
              key={i}
              strokeOpacity={0.8 - t * 0.45}
              d={`M0 114 C95 ${118 - i} 102 ${12 + 4 * i} 205 ${110 - i}
              S338 ${245 - 7 * i} 417 ${89 - i} S523 ${-8 + 5 * i} 580 118`}
            />
          )
        })}
      </g>
    </svg>
  )
}

function Home() {
  return (
    <main className="ens-home">
      <h1>
        What are you building<span>?</span>
      </h1>
      <Search />
      <nav className="ens-shortcuts" aria-label="Explore">
        {Object.entries({ components: 'Browse components', guide: 'Get started', tokens: 'Tokens' }).map(
          ([key, label]) => (
            <a className="ens-btn" key={key} href={'./catalog.html#' + key}>
              <Icon name={key} />
              {key === 'components' ? (
                <span>
                  Browse<span className="ens-long"> components</span>
                </span>
              ) : (
                label
              )}
            </a>
          ),
        )}
      </nav>
      <section className="ens-feature" aria-label="New components">
        <div className="ens-illustration">
          <Wave />
          <div>
            <span>New in v{version}</span>
            <h2>Overlays</h2>
          </div>
        </div>
        <div className="ens-demos">
          {['Popover', 'Dropdown', 'Tooltip', 'Toast'].map((name) => (
            <a href={'./catalog.html#' + name} key={name}>
              <Icon name={name} />
              {name}
              <Icon name="link" />
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}

const styles = read('../src/style.css').replace("@import './overlays.css';", '')
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
${favicon(styles)}
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ensemble UI · Component library</title>
<meta name="description" content="Browse ${examples.length} UI controls and Theme with live demos and copyable React and HTML examples.">
<style>${styles}\n${read('rail.css')}\n${read('home.css')}</style>
</head>
<body class="ens" data-theme="dark">
<script>try { if (localStorage.getItem('ensemble-theme') === 'light') document.body.dataset.theme = 'light' } catch {}</script>
${rail('home')}
<header class="ens-mast"><span class="ens-mark" aria-hidden="true"><b></b><b></b><b></b></span>Ensemble UI <span>v${version}</span></header>
${renderToStaticMarkup(<Home />)}
<script>${read('home.js')}</script>
</body>
</html>
`
writeFileSync('../docs/index.html', html)
