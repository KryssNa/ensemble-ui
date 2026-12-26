import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

const server = 'bin/ensemble-ui-mcp.mjs'
const rpc = (id, method, params) => ({ jsonrpc: '2.0', id, method, params })
const call = (id, name, args) => rpc(id, 'tools/call', { name, arguments: args })
const get = (id, entry, format) => call(id, 'get_ensemble', { id: entry, format })
const text = response => response.result.content[0].text

function run(messages, argv = [server]) {
  const input = messages.map(message => typeof message === 'string' ? message : JSON.stringify(message)).join('\n') + '\n'
  const { status, stdout, stderr } = spawnSync(process.execPath, argv, { input, encoding: 'utf8', timeout: 10000 })
  assert.equal(status, 0, stderr)
  assert.equal(stderr, '')
  const responses = stdout.trim().split('\n').map(line => JSON.parse(line))
  assert.equal(responses.length, messages.filter(message => typeof message === 'string' || message.id !== undefined).length)
  const byId = new Map()
  for (const response of responses) {
    assert.equal(response.jsonrpc, '2.0')
    assert.ok(!byId.has(response.id))
    byId.set(response.id, response)
  }
  return id => {
    assert.ok(byId.has(id), 'Missing response ' + id)
    return byId.get(id)
  }
}

test('stdio supports handshake and discovery, with no response to notifications', () => {
  const _meta = {
    'io.modelcontextprotocol/protocolVersion': '2026-07-28',
    'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1' },
    'io.modelcontextprotocol/clientCapabilities': {}
  }
  const reply = run([
    rpc(0, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } }),
    rpc(undefined, 'notifications/initialized'),
    rpc('ping', 'ping'),
    rpc(1, 'server/discover', { _meta }),
    rpc(2, 'tools/list', { _meta }),
    rpc(3, 'tools/list', { _meta: { ..._meta, 'io.modelcontextprotocol/protocolVersion': '2099-01-01' } }),
    '{',
    rpc(4, 'unknown'),
    call(5, 'unknown', {})
  ])
  assert.equal(reply(0).result.protocolVersion, '2025-06-18')
  assert.deepEqual(reply('ping').result, {})
  assert.ok(reply(1).result.supportedVersions.includes('2026-07-28'))
  assert.deepEqual(reply(1).result._meta['io.modelcontextprotocol/serverInfo'], reply(0).result.serverInfo)
  assert.deepEqual(reply(2).result.tools.map(tool => tool.name), ['search_ensemble', 'get_ensemble'])
  assert.ok(reply(2).result.tools.every(tool => tool.annotations.readOnlyHint))
  assert.equal(reply(3).error.code, -32022)
  assert.equal(reply(null).error.code, -32700)
  assert.equal(reply(4).error.code, -32601)
  assert.equal(reply(5).error.code, -32602)
})

test('catalog search, React, HTML, guides and invalid tool inputs', () => {
  const reply = run([
    call(1, 'search_ensemble', { query: 'Button', kind: 'component', limit: 1 }),
    get(2, 'component/button', 'react'), get(3, 'component/button', 'html'),
    get(4, 'guide/tokens'), get(5, '../../package.json'), get(6, 'component/button', 'unknown'),
    call(7, 'search_ensemble', { limit: 0 }),
    call(8, 'get_ensemble', { id: 'component/button', url: 'https://example.com' })
  ])
  assert.match(text(reply(1)), /Showing 1 of .*\n\ncomponent\/button /)
  assert.match(text(reply(2)), /<Button/)
  assert.match(text(reply(3)), /<button/i)
  assert.match(text(reply(4)), /tokens/i)
  for (const id of [5, 6, 7, 8]) assert.equal(reply(id).result.isError, true)
})

test('composition guide and both illustrated layouts have usable source', () => {
  const reply = run([get(1, 'guide/composition'), get(2, 'layout/edition'), get(3, 'layout/journal')])
  assert.match(text(reply(1)), /var\(--ens-golden-track/)
  assert.match(text(reply(2)), /data-golden="wide"/)
  assert.match(text(reply(3)), /data-golden="narrow"/)
})

test('complete local sources and verified remote fallback, with no arbitrary paths or redirects', t => {
  const scratch = '.qa/agents/server'
  mkdirSync(scratch, { recursive: true })
  const root = mkdtempSync(join(scratch, 'mcp-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const cli = join(root, server)
  mkdirSync(join(root, 'bin'))
  copyFileSync(server, cli)
  mkdirSync(join(root, 'docs/layouts'), { recursive: true })
  writeFileSync(join(root, 'docs/layouts/test.tsx'), 'local source')
  writeFileSync(join(root, 'outside.tsx'), 'private')
  const file = (path, data) => ({ path, sha256: createHash('sha256').update(data).digest('hex') })
  const entries = [
    [file('layouts/test.tsx', 'local source')],
    [file('patterns/source/test.tsx', 'remote source'), file('patterns/source/art.ts', 'helper')],
    [file('patterns/source/test.tsx', 'wrong hash')],
    [file('layouts/../../outside.tsx', 'private')],
    [file('layouts/test.tsx', 'wrong hash')]
  ].map((files, index) => ({ id: 'example/' + index, name: 'Example', description: 'Test', url: 'https://example.org/', files }))
  writeFileSync(join(root, 'docs/agents-index.json'), JSON.stringify({ version: '1', entries }))
  const mock = join(root, 'mock.mjs')
  writeFileSync(mock, `
    globalThis.fetch = async (url, options) => {
      if (options.redirect !== 'error') throw new Error('Unsafe redirect')
      const key = new URL(url).searchParams.get('sha256')
      if (!/^[0-9a-f]{64}$/.test(key)) throw new Error('Missing digest')
      url = url.split('?')[0]
      if (url === 'https://kryssna.github.io/ensemble-ui/patterns/source/test.tsx') return new Response('remote source')
      if (url === 'https://kryssna.github.io/ensemble-ui/patterns/source/art.ts') return new Response('helper')
      throw new Error('Unexpected URL')
    }
  `)
  const reply = run(entries.map(({ id }, index) => get(index, id, 'source')), ['--import', './' + mock, cli])
  assert.match(text(reply(0)), /local source/)
  assert.match(text(reply(1)), /remote source[\s\S]+art\.ts\nhelper/)
  for (const id of [2, 3, 4]) assert.equal(reply(id).result.isError, true)
  assert.doesNotMatch(text(reply(3)), /private/)
})
