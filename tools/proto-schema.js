import fs from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
let cache = null

function declarationsFile() {
  const entry = require.resolve('protococktail')
  return entry.replace(/index\.js$/, 'index.d.ts')
}

export function protoTypes() {
  if (cache) return cache
  const lines = fs.readFileSync(declarationsFile(), 'utf8').split('\n')
  const out = []
  let current = null
  for (const line of lines) {
    const start = line.match(/^\s+interface I(\w+) \{\s*$/)
    if (start) {
      current = { name: start[1], fields: [] }
      out.push(current)
      continue
    }
    if (current) {
      if (/^\s{4}\}\s*$/.test(line)) {
        current = null
        continue
      }
      const prop = line.match(/^\s+(?:public )?(\w+)\??:/)
      if (prop) current.fields.push(prop[1])
    }
  }
  cache = out.sort((a, b) => a.name.localeCompare(b.name))
  return cache
}

export function findProtoTypes(query) {
  const q = String(query || '').toLowerCase()
  const all = protoTypes()
  if (!q) return all
  return all.filter(t =>
    t.name.toLowerCase().includes(q) ||
    t.fields.some(f => f.toLowerCase().includes(q))
  )
}

let enumCache = null

export function protoEnums() {
  if (enumCache) return enumCache
  const lines = fs.readFileSync(declarationsFile(), 'utf8').split('\n')
  const out = []
  const namespaces = []
  let current = null
  let currentIndent = -1
  for (const line of lines) {
    const ns = line.match(/^(\s*)namespace (\w+) \{\s*$/)
    if (ns) {
      namespaces.push({ indent: ns[1].length, name: ns[2] })
      continue
    }
    const closing = line.match(/^(\s*)\}\s*$/)
    if (closing) {
      const indent = closing[1].length
      while (namespaces.length && namespaces[namespaces.length - 1].indent >= indent) namespaces.pop()
      if (current && currentIndent >= indent) current = null
      continue
    }
    const start = line.match(/^\s*enum (\w+) \{\s*$/)
    if (start) {
      current = {
        name: start[1],
        scope: namespaces.map(n => n.name).filter(n => n !== 'proto').join('.'),
        members: []
      }
      currentIndent = line.match(/^\s*/)[0].length
      out.push(current)
      continue
    }
    if (current) {
      const member = line.match(/^\s*(\w+) = (-?\d+)\s*,?\s*$/)
      if (member) current.members.push({ name: member[1], value: Number(member[2]) })
    }
  }
  enumCache = out.sort((a, b) => a.name.localeCompare(b.name) || a.scope.localeCompare(b.scope))
  return enumCache
}

export function findProtoEnums(name) {
  const q = String(name || '').toLowerCase()
  return protoEnums().filter(e => e.name.toLowerCase() === q)
}
