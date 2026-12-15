#!/usr/bin/env node
import { findProtoTypes, protoTypes } from './proto-schema.js'

const query = process.argv.slice(2).join(' ')
const matches = findProtoTypes(query)

if (!query) {
  console.log(`${protoTypes().length} protobuf types. Pass a name or field to filter, e.g.:`)
  console.log('  node tools/proto-browser.js AIRichResponseMessage')
  console.log('  node tools/proto-browser.js pollCreation')
  console.log('')
  for (const t of matches.slice(0, 40)) {
    console.log(t.name)
  }
  console.log(matches.length > 40 ? `… ${matches.length - 40} more` : '')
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
