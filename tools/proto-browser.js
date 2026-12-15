#!/usr/bin/env node
import readline from 'node:readline'
import { findProtoEnums, findProtoTypes, protoEnums, protoTypes } from './proto-schema.js'

const args = process.argv.slice(2)
const json = args.includes('--json')
const forceRepl = args.includes('--repl')
const query = args.filter(a => a !== '--json' && a !== '--repl').join(' ')
const matches = findProtoTypes(query)

if (json) {
  console.log(JSON.stringify(matches.map(t => ({ name: t.name, fields: t.fields })), null, 2))
} else if (!query) {
  if (process.stdin.isTTY || forceRepl) {
    startRepl()
  } else {
    console.log(`${protoTypes().length} protobuf types. Pass a name or field to filter, e.g.:`)
    console.log('  node tools/proto-browser.js AIRichResponseMessage')
    console.log('  node tools/proto-browser.js pollCreation')
    console.log('')
    for (const t of matches.slice(0, 40)) {
      console.log(t.name)
    }
    console.log(matches.length > 40 ? `… ${matches.length - 40} more` : '')
  }
} else if (matches.length === 0) {
  console.log(`No protobuf type matches "${query}".`)
} else {
  const limit = matches.slice(0, 30)
  for (const t of limit) {
    console.log(t.name)
    for (const f of t.fields) {
      console.log(`  · ${f}`)
    }
    console.log('')
  }
  if (matches.length > limit.length) {
    console.log(`… ${matches.length - limit.length} more types match`)
  }
}

function startRepl() {
  const interactive = Boolean(process.stdin.isTTY)
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: interactive
  })
  let running = true
  let pager = null

  rl.setPrompt('proto> ')

  const prompt = () => {
    if (running && interactive) rl.prompt()
  }

  const stop = () => {
    running = false
    rl.close()
  }

  const notFound = name => {
    console.log(`No protobuf type named "${name}".`)
    const near = findProtoTypes(name).slice(0, 5)
    if (near.length) console.log(`Did you mean: ${near.map(t => t.name).join(', ')}?`)
  }

  const more = () => {
    if (!pager) {
      console.log('Nothing more to show. Run `ls [prefix]` first.')
      return
    }
    const page = pager.names.slice(pager.offset, pager.offset + 30)
    for (const name of page) console.log(name)
    pager.offset += page.length
    const left = pager.names.length - pager.offset
    if (left > 0) console.log(`… ${left} more (type \`more\`)`)
    else pager = null
  }

  const list = prefix => {
    const p = prefix.toLowerCase()
    const names = [...new Set(protoTypes().map(t => t.name))]
      .filter(n => n.toLowerCase().startsWith(p))
    if (!names.length) {
      console.log(`No types${prefix ? ` starting with "${prefix}"` : ''}.`)
      return
    }
    pager = { names, offset: 0 }
    console.log(`${names.length} type(s)${prefix ? ` starting with "${prefix}"` : ''}:`)
    more()
  }

  const search = text => {
    const q = text.trim()
    if (!q) {
      console.log('Usage: search <text>')
      return
    }
    const found = findProtoTypes(q)
    if (!found.length) {
      console.log(`No protobuf type matches "${q}".`)
      return
    }
    const lq = q.toLowerCase()
    const limit = found.slice(0, 20)
    for (const t of limit) {
      console.log(t.name)
      const fields = t.name.toLowerCase().includes(lq)
        ? t.fields
        : t.fields.filter(f => f.toLowerCase().includes(lq))
      for (const f of fields) console.log(`  · ${f}`)
      console.log('')
    }
    if (found.length > limit.length) console.log(`… ${found.length - limit.length} more types match`)
  }

  const show = name => {
    if (!name) {
      console.log('Usage: show <TypeName>')
      return
    }
    const q = name.toLowerCase()
    const found = protoTypes().filter(t => t.name.toLowerCase() === q)
    if (!found.length) {
      notFound(name)
      return
    }
    const fields = [...new Set(found.flatMap(t => t.fields))]
    console.log(found[0].name)
    for (const f of fields) console.log(`  · ${f}`)
  }

  const showJson = name => {
    if (!name) {
      console.log('Usage: json <TypeName>')
      return
    }
    const q = name.toLowerCase()
    const found = protoTypes().filter(t => t.name.toLowerCase() === q)
    if (!found.length) {
      notFound(name)
      return
    }
    console.log(JSON.stringify(found.map(t => ({ name: t.name, fields: t.fields })), null, 2))
  }

  const showEnum = name => {
    if (!name) {
      console.log('Usage: enum <Name>')
      return
    }
    const found = findProtoEnums(name)
    if (!found.length) {
      console.log(`No protobuf enum named "${name}".`)
      const q = name.toLowerCase()
      const near = [...new Set(protoEnums().filter(e => e.name.toLowerCase().includes(q)).map(e => e.name))].slice(0, 5)
      if (near.length) console.log(`Similar: ${near.join(', ')}`)
      return
    }
    for (let i = 0; i < found.length; i++) {
      const e = found[i]
      console.log(found.length > 1 && e.scope ? `${e.scope}.${e.name}` : e.name)
      for (const m of e.members) console.log(`  ${m.name} = ${m.value}`)
      if (i < found.length - 1) console.log('')
    }
  }

  const printHelp = () => {
    console.log(`WhatsApp protobuf browser

Commands:
  search <text>     fuzzy search types and fields (bare text works too)
  show <TypeName>   show a type by exact name (case-insensitive)
  ls [prefix]       list type names, 30 per page (\`more\` for the next page)
  enum <Name>       show the members of an enum
  json <TypeName>   print a type as JSON
  help              show this help
  exit | quit       leave the browser`)
  }

  const handle = line => {
    const text = line.trim()
    if (!text) return
    const space = text.indexOf(' ')
    const cmd = (space === -1 ? text : text.slice(0, space)).toLowerCase()
    const rest = space === -1 ? '' : text.slice(space + 1).trim()
    if (cmd !== 'more') pager = null
    switch (cmd) {
      case 'exit':
      case 'quit':
        stop()
        return
      case 'help':
        printHelp()
        return
      case 'more':
        more()
        return
      case 'ls':
        list(rest)
        return
      case 'show':
        show(rest)
        return
      case 'enum':
        showEnum(rest)
        return
      case 'json':
        showJson(rest)
        return
      case 'search':
        search(rest)
        return
      default:
        search(text)
    }
  }

  rl.on('line', line => {
    handle(line)
    prompt()
  })
  rl.on('close', () => {
    running = false
  })
  rl.on('SIGINT', () => stop())

  if (interactive) {
    console.log('WhatsApp protobuf browser. Type `help` for commands, `exit` to leave.')
    prompt()
  }
}
