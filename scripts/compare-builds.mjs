// Compares two builds of the site page by page, to prove a refactor did not change what visitors or search engines see.
// Usage: node scripts/compare-builds.mjs <baseDist> <newDist> [--markup]
// For every pre-rendered .html file it compares: the set of files, <title>, meta tags (description, Open Graph,
// Twitter…), canonical URL, JSON-LD (parsed), link hrefs / image srcs, and the visible text (whitespace normalised,
// hashed asset names ignored). With --markup it also reports pages whose body HTML differs in any other way.
// Also compares the URL set in sitemap.xml. Exits 1 when anything differs.
import fs from 'node:fs'
import path from 'node:path'

const [baseDir, newDir] = process.argv.slice(2).filter(a => !a.startsWith('--'))
const showMarkup = process.argv.includes('--markup')
if (!baseDir || !newDir) {
  console.error('Usage: node scripts/compare-builds.mjs <baseDist> <newDist> [--markup]')
  process.exit(2)
}

const walk = (dir, rel = '') => fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).flatMap(e => {
  const r = path.posix.join(rel, e.name)
  if (e.isDirectory()) return walk(dir, r)
  return e.name.endsWith('.html') ? [r] : []
})

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' }
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
  return ENTITIES[e] ?? m
})
const norm = (s) => s.replace(/\s+/g, ' ').trim()
const unhash = (s) => s.replace(/(\/assets\/[\w.-]+?)-[\w-]{8,}(\.\w+)/g, '$1-[hash]$2')

function extract(html) {
  const head = html.split(/<\/head>/i)[0]
  const body = html.slice(head.length)
  const title = norm(decode((head.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || ''))
  const metas = {}
  for (const m of head.matchAll(/<meta\s+(name|property)="([^"]+)"\s+content="([^"]*)"/gi)) metas[`${m[1]}:${m[2]}`] = decode(m[3])
  const canonical = (head.match(/<link rel="canonical" href="([^"]*)"/i) || [])[1] || ''
  const ld = [...html.matchAll(/<script type="application\/ld\+json"(?:\s+id="([^"]*)")?>([\s\S]*?)<\/script>/gi)].map(m => {
    try { return `${m[1] || '(no-id)'} ${JSON.stringify(JSON.parse(m[2]))}` } catch { return `${m[1] || '(no-id)'} INVALID JSON` }
  })
  const links = [...body.matchAll(/\s(href|src)="([^"]*)"/gi)].map(m => `${m[1]}=${unhash(decode(m[2]))}`)
  const text = norm(decode(body
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')))
  const markup = norm(unhash(body.replace(/<!--[\s\S]*?-->/g, '')))
  return { title, metas, canonical, ld, links, text, markup }
}

// word-level diff: trims the common start and end, then shows what changed in between
function wordDiff(a, b) {
  const A = a.split(' '), B = b.split(' ')
  let s = 0
  while (s < A.length && s < B.length && A[s] === B[s]) s++
  let ea = A.length, eb = B.length
  while (ea > s && eb > s && A[ea - 1] === B[eb - 1]) { ea--; eb-- }
  const ctx = A.slice(Math.max(0, s - 6), s).join(' ')
  return `…${ctx} [- ${A.slice(s, ea).join(' ')} -] [+ ${B.slice(s, eb).join(' ')} +] ${A.slice(ea, ea + 6).join(' ')}…`
}

function listDiff(a, b) {
  const out = []
  const count = (arr) => arr.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())
  const ca = count(a), cb = count(b)
  for (const [k, n] of ca) if ((cb.get(k) || 0) < n) out.push(`- ${k}`)
  for (const [k, n] of cb) if ((ca.get(k) || 0) < n) out.push(`+ ${k}`)
  if (!out.length && a.join('\n') !== b.join('\n')) out.push('(same items, different order)')
  return out
}

const baseFiles = walk(baseDir).sort()
const newFiles = walk(newDir).sort()
let problems = 0
const missing = baseFiles.filter(f => !newFiles.includes(f))
const added = newFiles.filter(f => !baseFiles.includes(f))
if (missing.length) { problems++; console.log(`Missing in new build: ${missing.join(', ')}`) }
if (added.length) { problems++; console.log(`Only in new build: ${added.join(', ')}`) }

let same = 0, markupOnly = 0
for (const f of baseFiles.filter(f => newFiles.includes(f))) {
  const a = extract(fs.readFileSync(path.join(baseDir, f), 'utf-8'))
  const b = extract(fs.readFileSync(path.join(newDir, f), 'utf-8'))
  const notes = []
  if (a.title !== b.title) notes.push(`title: "${a.title}" → "${b.title}"`)
  if (a.canonical !== b.canonical) notes.push(`canonical: ${a.canonical} → ${b.canonical}`)
  for (const k of new Set([...Object.keys(a.metas), ...Object.keys(b.metas)])) {
    if (a.metas[k] !== b.metas[k]) notes.push(`meta ${k}: "${a.metas[k]}" → "${b.metas[k]}"`)
  }
  const ldDiff = listDiff(a.ld, b.ld)
  const gone = ldDiff.filter(l => l.startsWith('- ')), came = ldDiff.filter(l => l.startsWith('+ '))
  if (gone.length === 1 && came.length === 1 && gone[0].split(' ')[1] === came[0].split(' ')[1]) {
    // the same block changed: show just what changed in it
    notes.push(`JSON-LD ${gone[0].split(' ')[1]}: ${wordDiff(gone[0].slice(2), came[0].slice(2))}`)
  } else if (ldDiff.length) notes.push(`JSON-LD:\n      ${ldDiff.map(l => l.slice(0, 600)).join('\n      ')}`)
  const linkDiff = listDiff(a.links, b.links)
  if (linkDiff.length) notes.push(`links:\n      ${linkDiff.join('\n      ')}`)
  if (a.text !== b.text) notes.push(`visible text: ${wordDiff(a.text, b.text)}`)
  if (notes.length) {
    problems++
    console.log(`\n✗ ${f}\n  - ${notes.join('\n  - ')}`)
  } else {
    same++
    if (a.markup !== b.markup) {
      markupOnly++
      if (showMarkup) {
        let s = 0
        while (s < a.markup.length && a.markup[s] === b.markup[s]) s++
        console.log(`\n~ ${f} (markup only) at ${s}:\n    base: ${a.markup.slice(Math.max(0, s - 120), s + 160)}\n    new:  ${b.markup.slice(Math.max(0, s - 120), s + 160)}`)
      }
    }
  }
}

const sitemapUrls = (dir) => {
  const file = path.join(dir, 'sitemap.xml')
  return fs.existsSync(file) ? [...fs.readFileSync(file, 'utf-8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]) : null
}
const sa = sitemapUrls(baseDir), sb = sitemapUrls(newDir)
if (sa && sb) {
  const d = listDiff(sa, sb)
  if (d.length) { problems++; console.log(`\n✗ sitemap.xml URLs:\n  ${d.join('\n  ')}`) }
  else console.log(`\n✓ sitemap.xml: same ${sa.length} URLs in the same order`)
}

console.log(`\n${baseFiles.length} pages in base, ${newFiles.length} in new: ${same} identical in text/meta/JSON-LD/links` +
  `${markupOnly ? ` (${markupOnly} with markup-only differences${showMarkup ? '' : ', see --markup'})` : ''}, ${problems} difference group(s).`)
process.exit(problems ? 1 : 0)
