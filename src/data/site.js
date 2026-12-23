// Contact details, links and SEO defaults come from the "Header, footer & contact" (siteSettings) document in
// Sanity, saved to site.generated.json by scripts/fetch-content.mjs on every build.
import settings from './site.generated.json'
import destinations from './destinations.generated.json'
import { SITE_URL } from '../structuredData.js'

export { SITE_URL }
export const SETTINGS = settings
export const PHONE = settings.phone
export const PHONE_DISPLAY = settings.phoneDisplay
export const WHATSAPP = settings.whatsapp
export const WHATSAPP_DISPLAY = settings.whatsappDisplay
export const EMAIL = settings.email
export const HOURS = settings.hours
export const HOURS_NOTE = settings.hoursNote || ''
export const ADDRESS = settings.address
export const MAPS_URL = settings.mapsUrl || ''
export const MAP_EMBED = settings.mapEmbed || ''
export const SOCIALS = settings.socials
export const STATS = settings.stats

export const waLink = (text) => `https://wa.me/${WHATSAPP}${text ? `?text=${encodeURIComponent(text)}` : ''}`

// AI Pre-CAS interview simulator lives on its own domain; tag every link so its analytics show where students came from.
const AI_URL = settings.aiInterviewUrl || 'https://www.ggecaiinterview.com/'
export const aiInterviewUrl = (placement) =>
  `${AI_URL}${AI_URL.includes('?') ? '&' : '?'}utm_source=ggec-website&utm_medium=referral&utm_campaign=${placement}`
const hostOf = (url) => { try { return new URL(url).host } catch { return '' } }
// menu/footer links that point at the simulator get the same tracking tags
export const linkHref = (href, placement) => (hostOf(href) && hostOf(href) === hostOf(AI_URL) ? aiInterviewUrl(placement) : href)

// 3D globe markers. Each destination page has a "3D globe" tab in the admin (show, label, lat/lng, colour);
// globe order = the destinations' list order. The values below are only a fallback for a destination whose
// globe fields are empty (e.g. an older saved copy), so the globe never loses a marker.
const GLOBE_FALLBACK = {
  gb: { label: 'LONDON · UK', lat: 51.5, lng: -0.1, color: '#38BDF8' },
  us: { label: 'NEW YORK · USA', lat: 40.7, lng: -74.0, color: '#A78BFA' },
  ca: { label: 'TORONTO · CANADA', lat: 43.7, lng: -79.4, color: '#FB923C' },
  au: { label: 'SYDNEY · AUSTRALIA', lat: -33.9, lng: 151.2, color: '#FACC15' },
  nz: { label: 'AUCKLAND · NZ', lat: -36.8, lng: 174.8, color: '#4ADE80' },
  jp: { label: 'TOKYO · JAPAN', lat: 35.7, lng: 139.7, color: '#F472B6' },
  kr: { label: 'SEOUL · KOREA', lat: 37.6, lng: 127.0, color: '#F8FAFC' },
}
const SPARE_COLORS = ['#2DD4BF', '#A3E635', '#818CF8', '#FB7185', '#FBBF24']
const isNum = (n) => typeof n === 'number' && Number.isFinite(n)
// marker code = upper-case flag code (the country-shape file uses UK for gb)
const globeCode = (flag) => (flag === 'gb' ? 'UK' : String(flag || '').toUpperCase())
const globeOf = (d) => {
  const g = d.globe || {}, f = GLOBE_FALLBACK[d.flagCode] || {}
  if (g.show === false) return null
  const lat = isNum(g.lat) ? g.lat : f.lat, lng = isNum(g.lng) ? g.lng : f.lng
  if (!isNum(lat) || !isNum(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  return { label: g.label || f.label || d.country.toUpperCase(), lat, lon: lng, color: g.color || f.color }
}
// on the globe and its legend (in list order)
export const GLOBE_DESTINATIONS = destinations.flatMap((d, i) => {
  const g = globeOf(d)
  if (!g) return []
  return [{ code: globeCode(d.flagCode), name: d.country, to: `/${d.slug}`, ...g, color: g.color || SPARE_COLORS[i % SPARE_COLORS.length] }]
}).filter((d, i, all) => all.findIndex(x => x.code === d.code) === i)
// Destinations shown in the footer: the globe ones first, then any others in their Sanity order.
export const DESTINATIONS = [
  ...GLOBE_DESTINATIONS,
  ...destinations.filter(d => !GLOBE_DESTINATIONS.some(g => g.to === `/${d.slug}`)).map(d => ({ code: d.slug, name: d.country, to: `/${d.slug}` })),
]

// Home page head values (index.html gets the same at build time); pages put these back when the visitor leaves them
export const HOME_META = {
  title: settings.homeMeta.title,
  description: settings.homeMeta.description,
}
export const DEFAULT_IMAGE = settings.homeMeta.ogImage || `${SITE_URL}/hearder.webp`

// Where the "Review us on Google" buttons go. For a link that opens the review box directly: Google Business
// Profile → "Ask for reviews" → copy the g.page/r/…/review link into Sanity (SEO & Google tab).
export const REVIEW_URL = settings.reviewUrl || MAPS_URL
