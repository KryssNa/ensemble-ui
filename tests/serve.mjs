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
    const types = { css: 'text/css', html: 'text/html', js: 'text/javascript', woff2: 'font/woff2', webp: 'image/webp', mp4: 'video/mp4' }
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '')
    if (range && path.endsWith('.mp4')) {
      const start = Number(range[1])
      const end = Math.min(data.length - 1, Number(range[2] || data.length - 1))
      if (start > end) return res.writeHead(416).end()
      return res.writeHead(206, {
        'Content-Type':'video/mp4','Accept-Ranges':'bytes',
        'Content-Range':'bytes ' + start + '-' + end + '/' + data.length,
        'Content-Length':end - start + 1,
      }).end(data.subarray(start,end + 1))
    }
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
