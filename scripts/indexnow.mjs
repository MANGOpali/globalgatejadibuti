// Runs at the end of each production build on Vercel. Compares every page in the new build with the live site
// and tells Bing (and other IndexNow search engines) which pages are new or changed, so they are re-crawled
// within minutes instead of weeks. Never fails the build.
// The key file public/5721c195f1e92fe75a194e503dddedd5.txt proves we own the site — keep it.
import fs from 'node:fs'
import path from 'node:path'

const KEY = '5721c195f1e92fe75a194e503dddedd5'
const HOST = 'www.globalgateconsultancyjadibuti.com.np'
const DIST = path.resolve('dist')

// visible text inside #root, so asset file names and head changes don't count as "changed"
const pageText = (html) => (html.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/)?.[1] || '')
  .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
const titleOf = (html) => html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || ''

async function main() {
  if (process.env.VERCEL_ENV !== 'production' && !process.env.INDEXNOW_FORCE) {
    console.log('[indexnow] Not a production build — skipped')
    return
  }
  const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf-8')
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  const changed = []
  await Promise.all(urls.map(async (url) => {
    const route = new URL(url).pathname
    const file = path.join(DIST, route === '/' ? 'index.html' : `${route.slice(1)}.html`)
    if (!fs.existsSync(file)) return
    const fresh = fs.readFileSync(file, 'utf-8')
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'GlobalGateBuild/1.0' } })
      const live = res.ok ? await res.text() : ''
      if (process.env.INDEXNOW_FORCE || !res.ok || pageText(live) !== pageText(fresh) || titleOf(live) !== titleOf(fresh)) changed.push(url)
    } catch {
      changed.push(url)   // couldn't compare — submitting an unchanged page is harmless
    }
  }))
  if (!changed.length) { console.log('[indexnow] No page changes to report'); return }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: changed }),
    signal: AbortSignal.timeout(15000),
  })
  console.log(`[indexnow] Sent ${changed.length} changed page(s) → HTTP ${res.status}`)
}

main().catch(err => console.log('[indexnow] Skipped:', err.message))
