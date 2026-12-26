#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { readFile, realpath } from 'node:fs/promises'
import { join } from 'node:path'
import { createInterface } from 'node:readline'

const docs = await realpath(new URL('../docs/', import.meta.url))
const { version, entries } = JSON.parse(await readFile(join(docs, 'agents-index.json'), 'utf8'))
const serverInfo = { name: 'ensemble-ui', version }
const capabilities = { tools: {} }
const legacy = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const supportedVersions = ['2026-07-28', ...legacy]
const kinds = ['component', 'layout', 'pattern', 'guide']
const formats = ['react', 'html', 'source']
const tools = [
  {
    name: 'search_ensemble',
    description: 'Find Ensemble UI components, page layouts, patterns and guides. Use a returned id with get_ensemble.',
    annotations: { readOnlyHint: true, openWorldHint: false },
    inputSchema: {
      type: 'object', additionalProperties: false,
      properties: {
        query: { type: 'string', maxLength: 256 },
        kind: { type: 'string', enum: kinds },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 }
      }
    }
  },
  {
    name: 'get_ensemble',
    description: 'Get an Ensemble UI guide, React example, native HTML or complete layout/pattern files by exact id. Omit format for the best available example. Missing source files are fetched from the public Ensemble UI site and verified.',
    annotations: { readOnlyHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object', additionalProperties: false, required: ['id'],
      properties: {
        id: { type: 'string', description: 'Exact id from search_ensemble, e.g. component/button' },
        format: { type: 'string', enum: formats }
      }
    }
  }
]

const content = (text, isError = false) => ({ content: [{ type: 'text', text }], isError })
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '')

function search({ query = '', kind, limit = 10 }) {
  if (typeof query !== 'string' || query.length > 256 || (kind !== undefined && !kinds.includes(kind)) ||
      !Number.isInteger(limit) || limit < 1 || limit > 50) {
    return content('Use a query up to 256 characters, a catalog kind and a limit from 1 to 50.', true)
  }
  const terms = query.trim().split(/\s+/).map(normalize)
  const exact = normalize(query)
  const matches = entries.filter(entry => !kind || entry.kind === kind).map(entry => {
    const name = normalize(entry.name)
    const title = normalize(entry.id + ' ' + entry.name)
    const text = title + ' ' + normalize(entry.description)
    const score = terms.every(term => text.includes(term))
      ? Number(name === exact || normalize(entry.id) === exact) * 100 + terms.filter(term => title.includes(term)).length
      : -1
    return { entry, score }
  }).filter(match => match.score >= 0).sort((a, b) => b.score - a.score)
  const rows = matches.slice(0, limit).map(({ entry: e }) => [e.id + ' — ' + e.name, e.description, e.url].join('\n'))
  return content(['Showing ' + rows.length + ' of ' + matches.length + ' matches. Use get_ensemble with an id.', ...rows].join('\n\n'))
}

// Only the packaged manifest supplies paths. A changed local file must fail closed.
async function source({ path, sha256 }, signal) {
  if (!/^(?:layouts\/[a-z0-9-]+\.tsx|patterns\/source\/[a-z0-9.-]+\.(?:tsx?|html))$/i.test(path)) {
    throw new Error('Invalid catalog path')
  }
  const local = join(docs, path)
  let bytes
  try {
    if (await realpath(local) !== local) throw new Error('Unexpected symlink')
    bytes = await readFile(local, { signal })
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    const response = await fetch('https://kryssna.github.io/ensemble-ui/' + path + '?sha256=' + sha256, {
      signal, redirect: 'error', credentials: 'omit'
    })
    if (!response.ok) throw new Error('Source unavailable')
    bytes = Buffer.from(await response.arrayBuffer())
  }
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) throw new Error('Source changed')
  return path + '\n' + bytes.toString('utf8')
}

async function get({ id, format }, signal) {
  const entry = entries.find(e => e.id === id)
  if (!entry) return content('Unknown id. Use search_ensemble to find a catalog id.', true)
  const { name, description, url, code, html, files = [] } = entry
  const details = [id + ' — ' + name, description, url]
  const reactSource = files.some(file => file.path.endsWith('.tsx'))
  const htmlSource = files.some(file => file.path.endsWith('.html'))
  const available = [code || reactSource ? 'react' : '', html || htmlSource ? 'html' : '', files.length ? 'source' : ''].filter(Boolean)
  if (format === undefined) format = available[0]
  if (format !== undefined && !available.includes(format)) {
    return content(available.length ? 'Available formats: ' + available.join(', ') : 'Omit format to read this guide.', true)
  }
  if (format === 'react' && code) details.push(code)
  else if (format === 'html' && html) details.push(html)
  else if (files.length) {
    try {
      const timeout = AbortSignal.any([signal, AbortSignal.timeout(12000)])
      if (entry.kind === 'pattern') details.push('Retain applicable notices from https://kryssna.github.io/ensemble-ui/patterns/LICENSES.txt')
      details.push(...await Promise.all(files.map(file => source(file, timeout))))
    } catch {
      return content('Could not load verified source for ' + id + '. Check your connection or use a matching checkout. ' + url, true)
    }
  }
  return content(details.join('\n\n'))
}

const error = (code, message, data) => ({ error: { code, message, data } })
async function dispatch(method, params, signal) {
  if (!isObject(params)) return error(-32602, 'Invalid parameters')
  const requested = params._meta?.['io.modelcontextprotocol/protocolVersion']
  if (requested !== undefined && !supportedVersions.includes(requested)) {
    return error(-32022, 'Unsupported protocol version', { requested, supported: supportedVersions })
  }
  switch (method) {
    case 'initialize': {
      const protocolVersion = legacy.includes(params.protocolVersion) ? params.protocolVersion : legacy[0]
      return { result: { protocolVersion, capabilities, serverInfo } }
    }
    case 'server/discover':
      return { result: { supportedVersions, capabilities, _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo } } }
    case 'ping': return { result: {} }
    case 'tools/list': return { result: { tools } }
    case 'tools/call': {
      const tool = tools.find(t => t.name === params.name)
      if (!tool) return error(-32602, 'Unknown tool')
      const { arguments: args = {} } = params
      if (!isObject(args) || Object.keys(args).some(key => !Object.hasOwn(tool.inputSchema.properties, key))) {
        return { result: content('Invalid tool arguments. Check tools/list.', true) }
      }
      return { result: tool.name === 'search_ensemble' ? search(args) : await get(args, signal) }
    }
    default: return error(-32601, 'Method not found')
  }
}

const active = new Map()
function reply(id, body) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, ...body }) + '\n')
}

async function handle(line) {
  let request
  try { request = JSON.parse(line) }
  catch { return reply(null, error(-32700, 'Parse error')) }
  if (request?.jsonrpc !== '2.0' || typeof request.method !== 'string') return reply(null, error(-32600, 'Invalid request'))
  const { id, method, params = {} } = request
  if (id === undefined) {
    if (method === 'notifications/cancelled') active.get(params?.requestId)?.abort()
    return
  }
  if ((typeof id !== 'string' && !Number.isSafeInteger(id)) || active.has(id)) return reply(null, error(-32600, 'Invalid id'))
  const controller = new AbortController()
  active.set(id, controller)
  try {
    const response = await dispatch(method, params, controller.signal)
    if (!controller.signal.aborted) reply(id, response)
  } catch {
    if (!controller.signal.aborted) reply(id, error(-32603, 'Internal error'))
  } finally {
    active.delete(id)
  }
}

createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', handle)
