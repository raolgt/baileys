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
