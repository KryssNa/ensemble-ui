// Build the interactive examples independently from both the catalog and the npm library.
import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const site = dirname(fileURLToPath(import.meta.url))
const dir = join(site, '../docs/patterns')
const rows = JSON.parse(readFileSync(join(site, 'patterns.json'), 'utf8'))
const assets = join(dir, 'assets')
const source = join(dir, 'source')
mkdirSync(assets, { recursive: true })
const options = {
  bundle: true,
  minify: true,
  write: false,
  charset: 'utf8',
  legalComments: 'none',
  platform: 'browser',
  format: 'iife',
  jsx: 'automatic',
  target: 'es2022',
  nodePaths: [join(site, 'node_modules')],
  define: { 'process.env.NODE_ENV': '"production"' },
}
const globals = {
  react: 'React',
  'react/jsx-runtime': 'jsxRuntime',
  'react-dom': 'dom',
  'react-dom/client': 'client',
  three: 'THREE',
  'framer-motion': 'motion',
  './art': 'illustrations',
}
function shared(names) {
  return {
    name: 'shared',
    setup(builder) {
      builder.onResolve({ filter: /.*/ }, (args) =>
        names.includes(args.path) ? { path: args.path, namespace: 'shared' } : null,
      )
      builder.onLoad({ filter: /.*/, namespace: 'shared' }, (args) => ({
        contents: 'module.exports=window.' + globals[args.path],
        loader: 'js',
      }))
    },
  }
}
async function vendor(name, contents, externals = []) {
  const result = await build({
    ...options,
    // Keep embedded shader source byte-exact using escaped strings.
    supported: name === 'space' ? { 'template-literal': false } : {},
    stdin: { contents, resolveDir: site },
    plugins: [shared(externals)],
  })
  writeFileSync(
    join(assets, name + '.js'),
    '/*! Licenses in ../LICENSES.txt */\n' + result.outputFiles[0].text,
  )
}

const react = ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client']
await vendor(
  'runtime',
  `
  window.React=require('react')
  window.jsxRuntime=require('react/jsx-runtime')
  window.dom=require('react-dom')
  window.client=require('react-dom/client')
  window.illustrations=require('../docs/patterns/source/art.ts')
`,
)
await vendor('space', "import * as THREE from 'three'; window.THREE=THREE")
await vendor('motion', "window.motion=require('framer-motion')", react)

const licenses = ['react', 'react-dom', 'scheduler', 'three', 'framer-motion', 'motion-dom', 'motion-utils']
const notices = [readFileSync(join(site, '../THIRD_PARTY.md'), 'utf8')]
for (const dep of licenses) {
  const path = join(site, 'node_modules', dep)
  const license = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENSE.rst', 'LICENSE-MIT']
    .map((n) => join(path, n))
    .find(existsSync)
  if (!license) throw Error('Missing license for ' + dep)
  notices.push(dep + '\n' + readFileSync(license, 'utf8').trim())
}
writeFileSync(join(dir, 'LICENSES.txt'), notices.join('\n\n').replace(/[ \t]+$/gm, '') + '\n')
const escape = `<script>window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open],[aria-expanded="true"]'))parent.postMessage('escape-preview','*')})</script>`
const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src blob:; font-src 'self' data:; connect-src 'none'; form-action 'none'; base-uri 'none'">`
const reduced = `@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation-duration:1ms!important;animation-iteration-count:1!important}}`
const sizes = []
for (const [file, title] of rows) {
  const number = file.slice(0, 2)
  const path = join(source, file)
  const htmlPath = join(assets, number + '.html')
  const raw = readFileSync(path, 'utf8')
  if (/\.html$/.test(file)) {
    if (!/<head[^>]*>/i.test(raw)) throw Error('Missing head in ' + file)
    writeFileSync(
      htmlPath,
      raw
        .replace(/<head[^>]*>/i, (m) => m + policy + escape)
        .replace(/<\/head>/i, `<style>${reduced}</style></head>`),
    )
    continue
  }
  const scripts = ['runtime']
  if (/from\s*['"]three[/'"]/.test(raw)) scripts.push('space')
  if (raw.includes('framer-motion')) scripts.push('motion')
  const result = await build({
    ...options,
    stdin: {
      contents: `import Demo from './${file}';
      window.client.createRoot(document.getElementById('preview')).render(window.React.createElement(Demo));`,
      resolveDir: source,
      loader: 'tsx',
    },
    plugins: [shared(Object.keys(globals))],
  })
  const code = result.outputFiles[0].text
  sizes.push([number, code.length, scripts.join(' ')])
  const head = `<!doctype html><html lang="en"><head><meta charset="utf-8">${policy}${escape}<meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
  <style>@font-face{font-family:Inter;src:url(./inter.woff2) format("woff2");font-weight:100 900;font-display:swap}
  html,body,#preview{margin:0;min-height:100%;font-family:Inter,system-ui,sans-serif}body{background:#f5f6f7}button,input,select,textarea{font:inherit}*{box-sizing:border-box}button{cursor:pointer}img{max-width:100%}${reduced}</style>
  </head><body><div id="preview"></div>`
  const imports = scripts.map((s) => `<script src="./${s}.js"></script>`).join('')
  writeFileSync(
    htmlPath,
    head + imports + `<script>/* See ../LICENSES.txt */\n${code}</script></body></html>`,
  )
}
writeFileSync(join(assets, 'inter.woff2'), readFileSync(join(site, 'inter-latin.woff2')))
console.log('Built', rows.length, 'standalone previews, largest entry', sizes.sort((a, b) => b[1] - a[1])[0])
