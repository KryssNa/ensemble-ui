import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { examples, reactExample } from '../scripts/examples.mjs'
import { api } from '../scripts/api.mjs'

const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const write = (path, data) => writeFileSync(new URL('../docs/' + path, import.meta.url), data)
const { version, homepage } = JSON.parse(read('package.json'))
const file = (path) => ({
  path,
  sha256: createHash('sha256').update(read('docs/' + path)).digest('hex'),
})
const layouts = JSON.parse(read('site/layouts.json'))
const patterns = JSON.parse(read('site/patterns.json'))
const starter = `Install with npm install github:KryssNa/ensemble-ui. Import 'ensemble-ui/style.css' once.
React 18 or 19: import { Theme, Button } from 'ensemble-ui/react'. Wrap controls in <Theme theme="dark"> or <Theme theme="light">. Interactive Next.js components need a 'use client' boundary.
HTML: wrap controls in <div class="ens" data-theme="dark">. Import { mount } from 'ensemble-ui', call mount(root) once and run the returned cleanup when the root is removed.`
const tokens = 'Use the --ens-* CSS variables on the .ens wrapper. Override only the tokens you need. Keep focus visible and respect reduced motion.'
const themeRules = read('src/style.css').match(/^\.ens(?:\[data-theme="light"\])? \{[^}]+\}/gm).join('\n')
const entries = [
  ...examples.map((item) => ({
    id: 'component/' + item.name.toLowerCase(), kind: 'component', name: item.name,
    description: item.group + '. ' + item.note + ' ' + api[item.name].join('. '),
    url: homepage + 'catalog#' + item.name, code: reactExample(item), html: item.markup,
  })),
  ...layouts.map(({ id, name, description }) => ({
    id: 'layout/' + id, kind: 'layout', name, description: description + ' React with local sample data.',
    url: homepage + 'layouts#' + id, files: [file('layouts/' + id + '.tsx')],
  })),
  ...patterns.map(([filename, name, group]) => {
    const id = filename.split('.')[0]
    const path = 'patterns/source/' + filename
    const source = read('docs/' + path)
    const files = [file(path)]
    if (/from\s*['"]\.\/art['"]/.test(source)) files.push(file('patterns/source/art.ts'))
    const needs = ['three', 'framer-motion'].filter((pkg) => source.includes("'" + pkg + "'") || source.includes('"' + pkg + '"'))
    const type = filename.endsWith('.html') ? 'HTML' : 'React'
    return {
      id: 'pattern/' + id, kind: 'pattern', name,
      description: group + ' · ' + type + (needs.length ? ' with ' + needs.join(' and ') : '') + '.',
      url: homepage + 'patterns#' + id, files,
    }
  }),
  {
    id: 'guide/composition', kind: 'guide', name: 'Golden ratio, wireframes and 3D mockups',
    description: 'Pair --ens-golden-track with 1fr for a 61.8% and 38.2% split after gaps. Stack columns when content needs the space. Edition and Analytics put the wide column first. Journal and Inbox reverse it. Export wireframes as SVG and try a live screen in the desktop, tablet or phone mockup.',
    url: homepage + 'layouts?guides=1#edition',
    code: '.composition { display: grid; grid-template-columns: minmax(0, var(--ens-golden-track, 1.618034fr)) minmax(0, 1fr); gap: var(--ens-pad); }\n@media (max-width: 760px) { .composition { grid-template-columns: 1fr; } }',
  },
  { id: 'guide/setup', kind: 'guide', name: 'Install and use Ensemble UI', description: starter, url: homepage + 'catalog#guide' },
  { id: 'guide/tokens', kind: 'guide', name: 'Theme tokens', description: tokens, code: themeRules, url: homepage + 'catalog#tokens' },
]
if (new Set(entries.map(e => e.id)).size !== entries.length) throw Error('Duplicate catalog ID')
write('agents-index.json', JSON.stringify({ version, entries }, null, 2) + '\n')

const reference = `# Ensemble UI v${version}

> ${examples.length} controls, ${layouts.length} layouts and ${patterns.length} interactive patterns for React and HTML.

${starter}

## Library

- [Controls](${homepage}catalog): ${examples.map(e => e.name).join(', ')}.
- [Layouts](${homepage}layouts): ${layouts.map(l => l.name).join(', ')}.
- [Golden ratio](${homepage}layouts?guides=1#edition): compare asymmetric and equal columns. [Wireframes](${homepage}layouts?view=wireframe#journal) export as SVG. [3D mockups](${homepage}layouts?view=mockup#edition) show live screens.
- [Patterns](${homepage}patterns): load only the selected source and its listed dependencies.
- [Theme](${homepage}catalog#tokens): ${tokens}
- [Catalog index](${homepage}agents-index.json): IDs, examples, source paths relative to ${homepage} and SHA-256 digests.
- [MCP setup](${homepage}agents): search_ensemble and get_ensemble.
- [Licenses](${homepage}patterns/LICENSES.txt): retain applicable notices.
`
write('llms.txt', reference)
write('AGENTS.md', `# Using Ensemble UI

- Inspect the app's framework, dependencies and existing theme before choosing an example.
- Search ${homepage}agents-index.json or call search_ensemble, then get_ensemble with the exact id. Start with guide/setup and guide/tokens.
- Reuse the closest existing control. Keep one stylesheet import, scoped theme tokens and semantic HTML.
- Replace sample data and actions with the app's own state. Keep heavy pattern dependencies out of the initial bundle.
- Test keyboard operation, focus return, narrow screens, both themes and reduced motion. Run the project's type checks and tests.
- Preserve applicable licenses when redistributing source.

${reference}`)
console.log('Indexed', entries.length, 'references')
