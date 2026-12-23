// Fills index.html's home page <head> from the Sanity site settings at build time (used by vite.config.js):
// title, description, preview image, and the LocalBusiness / FAQ structured data, so the static head always
// matches what the team edited. Every pre-rendered page starts from this head (scripts/prerender.mjs).
import fs from 'node:fs'
import path from 'node:path'
import { SITE_URL, intlPhone, faqLd } from '../src/structuredData.js'

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ldJson = (data) => JSON.stringify(data, null, 2).replace(/</g, '\\u003c').replace(/\n/g, '\n    ')

export function loadContent(dir = 'src/data') {
  const read = (f) => JSON.parse(fs.readFileSync(path.resolve(dir, f), 'utf-8'))
  return { settings: read('site.generated.json'), home: read('home.generated.json') }
}

export function applyHomeHead(html, { settings, home }) {
  const { title, description, ogImage } = settings.homeMeta
  const image = ogImage || `${SITE_URL}/hearder.webp`
  const meta = (attr, key, value) => {
    html = html.replace(new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`), `$1${esc(value)}$2`)
  }
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
  meta('name', 'description', description)
  meta('property', 'og:title', title)
  meta('property', 'og:description', description)
  meta('property', 'og:image', image)
  meta('name', 'twitter:title', title)
  meta('name', 'twitter:description', description)
  meta('name', 'twitter:image', image)

  // contact details in the LocalBusiness block; the rest of it (description, services…) stays as written in index.html
  html = html.replace(/(<!-- JSON-LD Structured Data: Local Business -->\s*<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (all, open, json, close) => {
    const ld = JSON.parse(json)
    ld.telephone = [settings.phone, intlPhone(settings.whatsapp)]
    ld.email = settings.email
    if (settings.mapsUrl) ld.hasMap = settings.mapsUrl
    ld.sameAs = settings.socials.map(s => s.href)
    return `${open}\n    ${ldJson(ld)}\n    ${close}`
  })

  // FAQ rich results must match the FAQ shown on the page: the home page's FAQ section (left out if it is switched off)
  const faq = home.sections.find(s => s._type === 'homeFaq' && s.enabled !== false)
  const faqData = faqLd(faq?.faqs)
  html = html.replace(/(\s*<!-- JSON-LD Structured Data: FAQ Page[^>]*-->\s*<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (all, open, json, close) =>
    faqData ? `${open}\n    ${ldJson(faqData)}\n    ${close}` : '')
  return html
}
