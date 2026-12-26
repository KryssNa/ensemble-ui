import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'

const root = resolve('docs')
export const server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname
  // Mirror the file resolution used by GitHub Pages, including /patterns and /layouts.
  const file = pathname === '/' ? '/index.html' : /\.[^/]+$/.test(pathname) ? pathname : pathname + '.html'
  const path = resolve(root, '.' + file)
  if (!path.startsWith(root + sep)) return res.writeHead(404).end()
  try {
    const data = await readFile(path)
    const types = { html: 'text/html', js: 'text/javascript', woff2: 'font/woff2', webp: 'image/webp' }
    res.writeHead(200, {
      'Content-Type': types[path.split('.').pop()] || 'text/plain',
      'Access-Control-Allow-Origin': '*',
    })
    res.end(data)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
