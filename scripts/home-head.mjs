// Fills index.html's home page <head> from the Sanity site settings at build time (used by vite.config.js):
// title, description, preview image, and the LocalBusiness / FAQ structured data, so the static head always
// matches what the team edited. Every pre-rendered page starts from this head (scripts/prerender.mjs).
import fs from 'node:fs'
import path from 'node:path'
import { SITE_URL, intlPhone, faqLd, countryLabel } from '../src/structuredData.js'

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ldJson = (data) => JSON.stringify(data, null, 2).replace(/</g, '\\u003c').replace(/\n/g, '\n    ')

export function loadContent(dir = 'src/data') {
  const read = (f) => JSON.parse(fs.readFileSync(path.resolve(dir, f), 'utf-8'))
  const tryRead = (f) => { try { return read(f) } catch { return [] } }
  return {
    settings: read('site.generated.json'), home: read('home.generated.json'),
    destinations: tryRead('destinations.generated.json'), servicePages: tryRead('servicePages.generated.json'), localPages: tryRead('localPages.generated.json'),
  }
}

export function applyHomeHead(html, { settings, home, destinations = [], servicePages = [], localPages = [] }) {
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
    const office = intlPhone(settings.phoneDisplay || settings.phone)
    const whatsapp = intlPhone(settings.whatsapp)
    ld['@id'] = `${SITE_URL}/#organization`
    ld.telephone = [office, whatsapp]
    ld.email = settings.email
    if (settings.mapsUrl) ld.hasMap = settings.mapsUrl
    // the Google Maps listing counts as one of the business's own profiles
    ld.sameAs = [...new Set([...settings.socials.map(s => s.href), ld.hasMap].filter(Boolean))]
    ld.knowsLanguage = ['en', 'ne']
    ld.contactPoint = [
      { '@type': 'ContactPoint', contactType: 'admissions', telephone: office, email: settings.email, areaServed: 'NP', availableLanguage: ['English', 'Nepali'] },
      { '@type': 'ContactPoint', contactType: 'customer support', telephone: whatsapp, description: 'WhatsApp', availableLanguage: ['English', 'Nepali'] },
    ]
    // the areas the team has pages for, so "consultancy near Koteshwor" questions can match
    const areas = [...new Set(localPages.map(l => l.areaName).filter(Boolean))]
    if (areas.length) ld.areaServed = [{ '@type': 'City', name: 'Kathmandu' }, ...areas.filter(a => a !== 'Kathmandu').map(name => ({ '@type': 'Place', name: `${name}, Kathmandu` }))]
    if (destinations.length || servicePages.length) {
      ld.knowsAbout = [...destinations.map(d => `Studying in ${countryLabel(d.country)} from Nepal`), ...servicePages.map(s => s.title.split(' — ')[0])]
      // services straight from the pages the team edits, each with its own link
      ld.hasOfferCatalog = {
        '@type': 'OfferCatalog',
        name: 'Study abroad services',
        itemListElement: [
          { '@type': 'Offer', price: '0', priceCurrency: 'NPR', itemOffered: { '@type': 'Service', name: 'Free study abroad counselling', url: `${SITE_URL}/#contact` } },
          ...destinations.map(d => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: `Study in ${countryLabel(d.country)} from Nepal`, description: d.metaDescription, url: `${SITE_URL}/${d.slug}` } })),
          ...servicePages.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title.split(' — ')[0], description: s.metaDescription, url: `${SITE_URL}/${s.slug}` } })),
        ],
      }
    }
    return `${open}\n    ${ldJson(ld)}\n    ${close}`
  })

  // FAQ rich results must match the FAQ shown on the page: the home page's FAQ section (left out if it is switched off)
  const faq = home.sections.find(s => s._type === 'homeFaq' && s.enabled !== false)
  const faqData = faqLd(faq?.faqs)
  html = html.replace(/(\s*<!-- JSON-LD Structured Data: FAQ Page[^>]*-->\s*<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (all, open, json, close) =>
    faqData ? `${open}\n    ${ldJson(faqData)}\n    ${close}` : '')
  return html
}
