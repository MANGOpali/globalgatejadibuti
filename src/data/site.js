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

// The 3D globe's look stays in code: marker code and colour per destination (by flag code), in globe order.
// Names and links come from the destination pages, so a renamed page keeps working; a destination added in
// Sanity that isn't listed here gets footer links but no globe marker (the globe has no coordinates for it).
const GLOBE = [
  { flag: 'gb', code: 'UK', color: '#38BDF8' },
  { flag: 'us', code: 'US', color: '#A78BFA' },
  { flag: 'ca', code: 'CA', color: '#FB923C' },
  { flag: 'au', code: 'AU', color: '#FACC15' },
  { flag: 'nz', code: 'NZ', color: '#4ADE80' },
  { flag: 'jp', code: 'JP', color: '#F472B6' },
  { flag: 'kr', code: 'KR', color: '#F8FAFC' },
]
// on the globe and its legend (in globe order)
export const GLOBE_DESTINATIONS = GLOBE.flatMap(g => {
  const d = destinations.find(x => x.flagCode === g.flag)
  return d ? [{ code: g.code, name: d.country, to: `/${d.slug}`, color: g.color }] : []
})
// Destinations shown in the footer: the globe ones first, then any others in their Sanity order.
export const DESTINATIONS = [
  ...GLOBE_DESTINATIONS,
  ...destinations.filter(d => !GLOBE.some(g => g.flag === d.flagCode)).map(d => ({ code: d.slug, name: d.country, to: `/${d.slug}` })),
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
