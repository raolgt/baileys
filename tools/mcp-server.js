#!/usr/bin/env node
import readline from 'node:readline'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findProtoTypes } from './proto-schema.js'
import * as baileys from '../lib/index.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const PROTOCOL_VERSION = '2024-11-05'

const TOOLS = [
  {
    name: 'search_docs',
    description: 'Search Baileys Env documentation and library source for a term.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Term to search for' },
        limit: { type: 'number', description: 'Max results (default 20)' }
      },
      required: ['query']
    }
  },
  {
    name: 'browse_proto',
    description: 'Browse the WhatsApp protobuf schema: find message types and their fields.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Type or field name filter, e.g. AIRichResponse' }
      }
    }
  },
  {
    name: 'list_exports',
    description: 'List the public API exports of the library, optionally filtered.',
    inputSchema: {
      type: 'object',
      properties: {
        filter: { type: 'string', description: 'Case-insensitive substring filter' }
      }
    }
  }
]

function walk(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (entry.name.endsWith('.js') || entry.name.endsWith('.md')) out.push(full)
  }
}

function searchDocs(query, limit = 20) {
  const q = String(query || '').toLowerCase()
  if (!q) return 'Provide a query.'
  const files = []
  walk(path.join(root, 'lib'), files)
  const readme = path.join(root, 'README.md')
  if (fs.existsSync(readme)) files.push(readme)
  const hits = []
  for (const file of files) {
    const rel = path.relative(root, file)
    const lines = fs.readFileSync(file, 'utf8').split('\n')
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(q)) {
        hits.push(`${rel}:${i + 1}: ${lines[i].trim().slice(0, 160)}`)
        if (hits.length >= limit) break
      }
    }
    if (hits.length >= limit) break
  }
  return hits.length ? hits.join('\n') : `No matches for "${query}".`
}

function browseProto(query) {
  const matches = findProtoTypes(query || '').slice(0, 25)
  if (!matches.length) return `No protobuf type matches "${query}".`
  return matches.map(t => `${t.name}\n  ${t.fields.join('\n  ')}`).join('\n\n')
}

function listExports(filter = '') {
  const f = String(filter || '').toLowerCase()
  const names = Object.keys(baileys).filter(n => n.toLowerCase().includes(f))
  return `${names.length} export(s)${f ? ` matching "${filter}"` : ''}:\n` + names.join('\n')
}

const rl = readline.createInterface({ input: process.stdin })

process.stdout.on('error', err => {
  if (err.code === 'EPIPE') process.exit(0)
})

function send(payload) {
  process.stdout.write(JSON.stringify(payload) + '\n')
}

rl.on('line', async line => {
  let msg
  try {
    msg = JSON.parse(line)
  } catch {
    return
  }
  if (msg.id === undefined) return
  const reply = result => send({ jsonrpc: '2.0', id: msg.id, result })
  const fail = (code, message) => send({ jsonrpc: '2.0', id: msg.id, error: { code, message } })
  try {
    switch (msg.method) {
      case 'initialize':
        reply({
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: { name: 'bailenv-tools', version: '1.0.0' }
        })
        break
      case 'ping':
        reply({})
        break
      case 'tools/list':
        reply({ tools: TOOLS })
        break
      case 'tools/call': {
        const { name, arguments: args = {} } = msg.params || {}
        let text
        if (name === 'search_docs') text = searchDocs(args.query, args.limit)
        else if (name === 'browse_proto') text = browseProto(args.query)
        else if (name === 'list_exports') text = listExports(args.filter)
        else throw new Error(`unknown tool: ${name}`)
        reply({ content: [{ type: 'text', text }] })
        break
      }
      default:
        fail(-32601, `method not found: ${msg.method}`)
    }
  } catch (err) {
    fail(-32603, err.message)
  }
})
