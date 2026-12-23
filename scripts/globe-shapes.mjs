// Adds country outlines to dist/globe/countries.json for any destination on the 3D globe that the
// hand-made shape file doesn't cover yet (e.g. a new country added in the admin), so it gets shaded and
// becomes clickable like the others. Shapes come from world-atlas (Natural Earth 1:50m), rounded to 2
// decimals like the existing file. Existing shapes are never changed. Runs after `vite build`.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { feature } from 'topojson-client'

const require = createRequire(import.meta.url)
const OUT = 'dist/globe/countries.json'
if (!existsSync(OUT)) {
  console.log('[globe] no dist/globe/countries.json — skipped')
  process.exit(0)
}

const shapes = JSON.parse(readFileSync(OUT, 'utf8'))
const destinations = JSON.parse(readFileSync('src/data/destinations.generated.json', 'utf8'))
// same code rule as src/data/site.js (the shape file uses UK for gb)
const codeOf = (flag) => (flag === 'gb' ? 'UK' : String(flag || '').toUpperCase())
const wanted = destinations
  .filter((d) => d.globe?.show !== false && /^[a-z]{2}$/.test(d.flagCode || ''))
  .map((d) => ({ flag: d.flagCode, code: codeOf(d.flagCode), country: d.country }))
  .filter((w) => !shapes[w.code])

if (!wanted.length) {
  console.log(`[globe] country shapes: ${Object.keys(shapes).length} (nothing to add)`)
  process.exit(0)
}

const countries = require('i18n-iso-countries')
const world = require('world-atlas/countries-50m.json')
const byId = new Map(feature(world, world.objects.countries).features.map((f) => [String(f.id), f]))
const r2 = (n) => Math.round(n * 100) / 100

const added = []
for (const w of wanted) {
  const num = countries.alpha2ToNumeric(w.flag.toUpperCase())
  const f = num && byId.get(String(num).padStart(3, '0'))
  if (!f || !f.geometry) {
    console.warn(`[globe] WARNING: no outline found for ${w.country} (${w.flag}) — marker shown, country not shaded`)
    continue
  }
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  // outer rings only, like the existing file
  shapes[w.code] = polys
    .map((poly) => poly[0].map(([lon, lat]) => [r2(lon), r2(lat)]).filter((p, i, a) => !i || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]))
    .filter((ring) => ring.length >= 4)
  added.push(`${w.code} (${w.country})`)
}
writeFileSync(OUT, JSON.stringify(shapes))
console.log(`[globe] added country shapes: ${added.join(', ') || 'none'}`)
