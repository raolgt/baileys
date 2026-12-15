#!/usr/bin/env node
import readline from 'node:readline'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findProtoTypes, protoTypes } from './proto-schema.js'
import * as baileys from '../lib/index.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const PROTOCOL_VERSION = '2024-11-05'
const SEARCH_SCOPES = ['all', 'docs', 'code']

const TOOLS = [
  {
    name: 'search_docs',
    description:
      'Search the Baileys Env documentation and/or library source for a term. Returns file:line hits.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Term to search for (case-insensitive substring)' },
        limit: { type: 'number', description: 'Max results (default 20)' },
        scope: {
          type: 'string',
          enum: SEARCH_SCOPES,
          description:
            "Where to search: 'all' (default), 'docs' (README + docs/*.md) or 'code' (lib/**/*.js)"
        }
      },
      required: ['query']
    }
  },
  {
    name: 'browse_proto',
    description:
      'Browse the WhatsApp protobuf schema. An exact type name (case-insensitive) lists all of its fields; any other query fuzzy-matches type and field names.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Exact type name or fuzzy filter, e.g. AIRichResponse'
        }
      }
    }
  },
  {
    name: 'list_exports',
    description:
      'List the public API exports of the library, optionally filtered and grouped by kind (class, function, constant).',
    inputSchema: {
      type: 'object',
      properties: {
        filter: { type: 'string', description: 'Case-insensitive substring filter' },
        group: { type: 'boolean', description: 'Group results by kind: class, function or constant' }
      }
    }
  },
  {
    name: 'message_skeleton',
    description:
      'Get a ready-to-edit JavaScript snippet for sock.sendMessage(jid, { ... }) illustrating a messaging feature of this library.',
    inputSchema: {
      type: 'object',
      properties: {
        feature: {
          type: 'string',
          description:
            "Feature to illustrate: text, image, buttons, interactive, rich, event, payment, ad-reply, poll, reaction, edit, delete, album or sticker"
        }
      },
      required: ['feature']
    }
  }
]

function walk(dir, out, extensions) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out, extensions)
    else if (extensions.some(ext => entry.name.endsWith(ext))) out.push(full)
  }
}

function collectSearchFiles(scope) {
  const files = []
  if (scope === 'all' || scope === 'docs') {
    const readme = path.join(root, 'README.md')
    if (fs.existsSync(readme)) files.push(readme)
    const docs = path.join(root, 'docs')
    if (fs.existsSync(docs)) walk(docs, files, ['.md'])
  }
  if (scope === 'all' || scope === 'code') {
    const lib = path.join(root, 'lib')
    if (fs.existsSync(lib)) walk(lib, files, ['.js'])
  }
  return files
}

function searchDocs(query, limit = 20, scope = 'all') {
  const q = String(query || '').toLowerCase()
  if (!q) return 'Provide a query.'
  const s = String(scope || 'all').toLowerCase()
  if (!SEARCH_SCOPES.includes(s)) {
    return `Unknown scope "${scope}". Use one of: ${SEARCH_SCOPES.join(', ')}.`
  }
  const max = Math.max(1, Math.floor(Number(limit)) || 20)
  const hits = []
  for (const file of collectSearchFiles(s)) {
    const rel = path.relative(root, file)
    const lines = fs.readFileSync(file, 'utf8').split('\n')
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(q)) {
        hits.push(`${rel}:${i + 1}: ${lines[i].trim().slice(0, 160)}`)
        if (hits.length >= max) break
      }
    }
    if (hits.length >= max) break
  }
  return hits.length ? hits.join('\n') : `No matches for "${query}" in scope "${s}".`
}

function uniqueFields(type) {
  // merged .d.ts declarations repeat properties; show each field once
  return [...new Set(type.fields)]
}

function browseProto(query) {
  const q = String(query || '').trim()
  if (q) {
    const exact = protoTypes().find(t => t.name.toLowerCase() === q.toLowerCase())
    if (exact) {
      const fields = uniqueFields(exact)
      return `${exact.name} (exact match, ${fields.length} field(s))\n  ${fields.length ? fields.join('\n  ') : '(no fields)'}`
    }
  }
  const all = findProtoTypes(q)
  if (!all.length) return `No protobuf type matches "${query}".`
  const shown = all.slice(0, 25)
  const body = shown.map(t => `${t.name}\n  ${uniqueFields(t).join('\n  ')}`).join('\n\n')
  return all.length > shown.length ? `${body}\n\n… ${all.length - shown.length} more types match` : body
}

function exportKind(name, value) {
  if (typeof value === 'function') return /^[A-Z]/.test(name) ? 'class' : 'function'
  return 'constant'
}

function listExports(filter = '', group = false) {
  const f = String(filter || '').toLowerCase()
  const names = Object.keys(baileys).filter(n => n.toLowerCase().includes(f))
  const header = `${names.length} export(s)${f ? ` matching "${filter}"` : ''}:`
  if (!group) return `${header}\n${names.join('\n')}`
  const groups = { class: [], function: [], constant: [] }
  for (const name of names) groups[exportKind(name, baileys[name])].push(name)
  const labels = { class: 'Classes', function: 'Functions', constant: 'Constants' }
  const blocks = []
  for (const kind of ['class', 'function', 'constant']) {
    if (!groups[kind].length) continue
    blocks.push(`${labels[kind]} (${groups[kind].length})\n${groups[kind].map(n => `  ${n}`).join('\n')}`)
  }
  return `${header}\n\n${blocks.join('\n\n')}`
}

const SKELETONS = {
  text: `await sock.sendMessage(jid, {
  text: 'Hello *world*'
})
// third argument is optional: { quoted: m } to reply to m`,

  image: `await sock.sendMessage(jid, {
  image: { url: './banner.png' }, // Buffer, local path or { url }
  caption: 'Hello from Baileys Env'
})`,

  buttons: `await sock.sendMessage(jid, {
  text: 'Pick one',
  footer: 'Baileys Env',
  buttons: [
    { text: 'Sign up', id: '#SignUp' },
    {
      text: 'Select',
      sections: [{
        title: 'Menu',
        rows: [{ title: 'Ping', description: 'Check latency', id: '#ping' }]
      }]
    }
  ]
})`,

  interactive: `await sock.sendMessage(jid, {
  interactive: {
    header: { title: 'Baileys Env' },
    body: 'Choose an option',
    footer: 'Yuunoa',
    nativeFlow: {
      buttons: [
        { type: 'quick_reply', text: 'Menu', id: '.menu' },
        { type: 'quick_reply', text: 'Ping', id: '.ping' }
      ],
      messageVersion: 1
    }
  }
})
// use exactly one of interactive.nativeFlow or interactive.carousel`,

  rich: `await sock.sendMessage(jid, {
  richResponse: {
    headerText: 'Build report',
    contentText: 'Everything that changed today:',
    table: [['Module', 'Status'], ['Store', 'ok']],
    title: 'Modules',
    code: 'const ok = modules.every(m => m.status === "ok")',
    language: 'javascript',
    footerText: 'Baileys Env'
  }
})
// richResponse also accepts an array of items: [{ text: '...' }, { table: [...] }]`,

  event: `await sock.sendMessage(jid, {
  event: {
    name: 'Launch party',
    description: 'We ship it',
    startDate: new Date('2026-12-20T10:00:00Z'), // must be a Date
    endDate: new Date('2026-12-20T12:00:00Z'),
    location: { name: 'Jakarta', degreesLatitude: -6.2, degreesLongitude: 106.8 },
    extraGuestsAllowed: true,
    isScheduleCall: false
  }
})`,

  payment: `// Payment invite (3 = proto.Message.PaymentInviteMessage.ServiceType.UPI)
await sock.sendMessage(jid, {
  paymentInviteServiceType: 3
})

// Request money:
// await sock.sendMessage(jid, { text: 'Please pay', requestPaymentFrom: '0@s.whatsapp.net' })

// Order (thumbnail must be a Buffer):
// await sock.sendMessage(jid, {
//   orderText: 'My order',
//   thumbnail: fs.readFileSync('./banner.png'),
//   orderTitle: 'Baileys Env',
//   totalAmount1000: 1000,
//   currencyCode: 'IDR'
// })`,

  'ad-reply': `await sock.sendMessage(jid, {
  text: 'Did you know?',
  externalAdReply: {
    title: 'Baileys Env',
    body: 'One line of body text',
    thumbnail: fs.readFileSync('./banner.png'), // must be a Buffer
    largeThumbnail: true,
    url: 'https://github.com/raolgt/baileys'
  }
})`,

  poll: `await sock.sendMessage(jid, {
  poll: {
    name: 'Where do we eat?',
    values: ['Pizza', 'Sushi', 'Noodles'],
    selectableCount: 1 // >1 for multiple choice
  }
})`,

  reaction: `await sock.sendMessage(jid, {
  react: {
    text: '👍', // empty text removes the reaction
    key: m.key
  }
})`,

  edit: `await sock.sendMessage(jid, {
  text: 'Corrected text',
  edit: sent.key // key of the message to edit
})`,

  delete: `await sock.sendMessage(jid, {
  delete: sent.key // key of the message to revoke
})`,

  album: `const album = await sock.sendMessage(jid, {
  album: { expectedImageCount: 2, expectedVideoCount: 0 }
})
await sock.sendMessage(jid, { image: { url: './one.png' }, albumParentKey: album.key })
await sock.sendMessage(jid, { image: { url: './two.png' }, albumParentKey: album.key })`,

  sticker: `await sock.sendMessage(jid, {
  sticker: fs.readFileSync('./sticker.webp') // Buffer, local path or { url }
})`
}

const FEATURES = Object.keys(SKELETONS)

function messageSkeleton(feature) {
  const key = String(feature || '').trim().toLowerCase().replace(/_/g, '-')
  const resolved = key === 'ad' || key === 'adreply' ? 'ad-reply' : key
  const snippet = SKELETONS[resolved]
  if (!snippet) {
    return `Unknown feature "${feature}". Supported features: ${FEATURES.join(', ')}.`
  }
  return snippet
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
        if (name === 'search_docs') text = searchDocs(args.query, args.limit, args.scope)
        else if (name === 'browse_proto') text = browseProto(args.query)
        else if (name === 'list_exports') text = listExports(args.filter, args.group)
        else if (name === 'message_skeleton') text = messageSkeleton(args.feature)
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
