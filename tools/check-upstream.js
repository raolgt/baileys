#!/usr/bin/env node
/**
 * Check whether a newer upstream Baileys release is published on npm.
 *
 * Usage: node tools/check-upstream.js [--commits]
 *
 * Exit codes: 0 = up to date, 1 = update available, 2 = error.
 *
 * Read-only: this tool never writes to the repository.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const REGISTRY_URL = 'https://registry.npmjs.org/@whiskeysockets/baileys/latest'
const REPO = 'WhiskeySockets/Baileys'
const TIMEOUT_MS = 15_000
const MAX_COMMITS = 15

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))

const USAGE = `Check whether a newer upstream Baileys release is published on npm.

Usage:
  node tools/check-upstream.js [--commits]

Options:
  --commits   Also list upstream commit summaries since the local version
              (feat/fix commits are highlighted). Uses the GitHub API.
  -h, --help  Show this help.

Output:
  Baileys Env  <local version from package.json>
  Upstream     <latest version published on npm>
  Status       up to date | UPDATE AVAILABLE <version>

Exit codes:
  0  up to date
  1  update available
  2  error (network, registry, invalid version, unknown option, ...)

Environment:
  GITHUB_TOKEN  Optional. Raises the GitHub API rate limit for --commits.

Read-only: this tool never writes to the repository.`

function parseArgs(argv) {
  const args = { commits: false, help: false }
  for (const arg of argv) {
    if (arg === '--commits') args.commits = true
    else if (arg === '--help' || arg === '-h') args.help = true
    else throw new Error(`unknown option "${arg}" (try --help)`)
  }
  return args
}

function readLocalVersion() {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  if (!pkg.version) throw new Error('package.json has no version field')
  return pkg.version
}

/** Normalize "7.2.2-bailenv.1" or "v7.2.2" to the semver core "7.2.2". */
function semverCore(version) {
  const match = String(version).trim().match(/^v?(\d+)\.(\d+)\.(\d+)/)
  if (!match) throw new Error(`cannot parse a semver version from "${version}"`)
  return `${Number(match[1])}.${Number(match[2])}.${Number(match[3])}`
}

/** Compare two versions by their semver core. Returns -1, 0 or 1. */
function compareVersions(a, b) {
  const pa = semverCore(a).split('.').map(Number)
  const pb = semverCore(b).split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1
  }
  return 0
}

async function fetchJson(url, { headers = {}, timeoutMs = TIMEOUT_MS } = {}) {
  const options = {
    headers: { accept: 'application/json', 'user-agent': 'bailenv-check-upstream', ...headers }
  }
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    options.signal = AbortSignal.timeout(timeoutMs)
  }

  let res
  try {
    res = await fetch(url, options)
  } catch (err) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new Error(`request timed out after ${timeoutMs}ms (${url})`)
    }
    throw new Error(`network error: ${err?.message ?? err} (${url})`)
  }

  let body
  try {
    body = await res.json()
  } catch {
    body = undefined
  }
  return { res, body }
}

async function fetchUpstreamVersion() {
  const { res, body } = await fetchJson(REGISTRY_URL)
  if (!res.ok) throw new Error(`npm registry responded ${res.status} ${res.statusText}`)
  if (!body?.version) throw new Error('npm registry response has no version field')
  return body.version
}

function githubError(res, body) {
  const message = body?.message
  const remaining = res.headers.get('x-ratelimit-remaining')
  const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000
  if ((res.status === 403 || res.status === 429) && (remaining === '0' || /rate limit/i.test(message ?? ''))) {
    const when = Number.isFinite(reset) && reset > 0 ? `, resets at ${new Date(reset).toLocaleTimeString()}` : ''
    return `GitHub API rate limit reached${when} (set GITHUB_TOKEN to raise it)`
  }
  if (res.status === 404) return 'GitHub compare not found (tag for the local version or branch master missing)'
  return `GitHub API responded ${res.status} ${res.statusText}${message ? `: ${message}` : ''}`
}

async function fetchCompare(localVersion) {
  const base = `v${semverCore(localVersion)}`
  const url = `https://api.github.com/repos/${REPO}/compare/${encodeURIComponent(base)}...master`
  const headers = { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' }
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`

  const { res, body } = await fetchJson(url, { headers })
  if (!res.ok) throw new Error(githubError(res, body))
  return { base, ...body }
}

function isFeatureCommit(summary) {
  return /^(feat|fix)(\(|!|:)/i.test(summary)
}

function printCommits(data) {
  const label = 'Commits'.padEnd(13)
  const ahead = Number.isInteger(data.ahead_by) ? data.ahead_by : undefined
  const range = `${data.base}...master`
  const summaries = (Array.isArray(data.commits) ? data.commits : [])
    .map(c => (c?.commit?.message ?? '').split('\n')[0].trim())
    .filter(Boolean)

  if (summaries.length === 0) {
    console.log(`${label}${range}, no new commits`)
    return
  }

  const count = ahead ?? summaries.length
  console.log(`${label}${range}, ${count} ahead`)

  // Keep chronological order inside each group, but surface feat/fix first.
  const highlighted = summaries.filter(isFeatureCommit)
  const rest = summaries.filter(s => !isFeatureCommit(s))
  const shown = [...highlighted, ...rest].slice(0, MAX_COMMITS)
  for (const summary of shown) {
    console.log(`  ${isFeatureCommit(summary) ? '*' : '-'} ${summary}`)
  }
  const hidden = Math.max(0, count - shown.length)
  if (hidden > 0) console.log(`  … ${hidden} more commit${hidden === 1 ? '' : 's'}`)
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  if (args.help) {
    console.log(USAGE)
    return 0
  }

  const localVersion = readLocalVersion()
  const upstreamVersion = await fetchUpstreamVersion()
  const comparison = compareVersions(upstreamVersion, localVersion)

  let status
  let exitCode
  if (comparison > 0) {
    status = `UPDATE AVAILABLE ${upstreamVersion}`
    exitCode = 1
  } else if (comparison < 0) {
    status = `up to date (local is ahead of npm)`
    exitCode = 0
  } else {
    status = 'up to date'
    exitCode = 0
  }

  console.log(`${'Baileys Env'.padEnd(13)}${localVersion}`)
  console.log(`${'Upstream'.padEnd(13)}${upstreamVersion}`)
  console.log(`${'Status'.padEnd(13)}${status}`)

  if (args.commits) {
    try {
      printCommits(await fetchCompare(localVersion))
    } catch (err) {
      // --commits is best-effort: never turn a successful version check into an error exit.
      console.log(`${'Commits'.padEnd(13)}unavailable (${err.message})`)
    }
  }

  return exitCode
}

main()
  .then(code => {
    process.exitCode = code
  })
  .catch(err => {
    console.error(`check-upstream: ${err?.message ?? err}`)
    process.exitCode = 2
  })
