// Pulls the website's content from Sanity (project ma4cwx8o, public dataset) at build time and writes it as JSON
// the site imports: blog posts, videos, and every editable page (settings, home page, destinations, services,
// area pages, intakes, reviews). Publishing in Sanity triggers a Vercel rebuild via webhook.
//
// Fallback: the generated JSON files are committed. If Sanity can't be reached, or a document comes back
// missing/invalid, that part keeps its last saved file (a warning is printed) so the build never breaks and
// never ships an empty page. SANITY_OFFLINE=1 skips Sanity entirely (to test the fallback).
// Field-by-field documentation of the queries: CONTENT-MODEL.md in the studio repo.
import fs from 'node:fs'
import path from 'node:path'

const PROJECT = 'ma4cwx8o'
const DATASET = 'production'
const OFFLINE = !!process.env.SANITY_OFFLINE && process.env.SANITY_OFFLINE !== '0'
// live API, not the CDN: a build starts seconds after a publish/delete, and the CDN can still serve the old copy.
// Offline mode points at a host that cannot exist, so the real "unreachable" path is what gets exercised.
const API = OFFLINE
  ? 'https://sanity-offline.invalid/data/query'
  : `https://${PROJECT}.api.sanity.io/v2025-01-01/data/query/${DATASET}`
const OUT = path.resolve('src/data')

const POSTS_QUERY = `*[_type == "post" && defined(slug.current) && !(_id in path("drafts.**"))] | order(publishedAt desc) {
  "slug": slug.current, title, metaTitle, metaDescription, publishedAt, category, readTime, excerpt, intro, cta, body,
  "imgUrl": coverImage.asset->url, "imgAlt": coverImage.alt, "hotspot": coverImage.hotspot
}`
const VIDEOS_QUERY = `*[_type == "video" && defined(youtubeUrl) && !(_id in path("drafts.**"))] | order(publishedAt desc, _createdAt asc) {
  title, youtubeUrl, category, publishedAt
}`

// Page content: one query, one consistent snapshot. Shapes match the old src/data/*.js objects.
const HERO = `coalesce(heroImage.asset->url + "?w=1400&h=700&fit=crop&auto=format", heroImg)`
const SITE_QUERY = `{
  "settings": *[_id == "siteSettings"][0]{
    ..., "homeMeta": homeMeta{title, description, "ogImage": ogImage.asset->url + "?w=1200&h=630&fit=crop&auto=format"}
  },
  "home": *[_id == "homePage"][0]{
    sections[]{
      ...,
      _type == "homeAbout" => {
        "imageUrl": coalesce(image.asset->url + "?w=900&h=1100&fit=crop&auto=format", imageUrl),
        "photos": photos[defined(asset)]{
          "url": asset->url + "?w=900&h=1100&fit=crop&auto=format&q=80" +
            select(defined(hotspot) => "&crop=focalpoint&fp-x=" + string(hotspot.x) + "&fp-y=" + string(hotspot.y), ""),
          alt
        }
      }
    }
  },
  "reviews": *[_type == "review" && showOnHome != false && !(_id in path("drafts.**"))] | order(order asc){name, tag, text},
  "destinations": *[_type == "destination" && !(_id in path("drafts.**"))] | order(order asc) {
    "slug": slug.current, country, flagCode, order, "heroImg": ${HERO},
    metaTitle, metaDescription, tagline, intro,
    stats[]{n, l}, whyStudy[]{title, desc}, requirements[]{label, value},
    universitiesTitle, universities, steps,
    "relatedSlugs": relatedPosts[]->slug.current,
    showAiCallout, videoCategories, globe{show, label, lat, lng, color}
  },
  "servicePages": *[_type == "servicePage" && !(_id in path("drafts.**"))] | order(order asc) {
    "slug": slug.current, title, metaTitle, metaDescription, "heroImg": ${HERO},
    tagline, badge, intro, stats[]{n, l}, quickFacts[]{label, value},
    "sections": sections[]{
      "type": select(_type == "serviceCardsSection" => "cards", "table"),
      heading, intro, items[]{title, desc, label, value}
    },
    steps, faqs[]{q, a},
    "relatedSlugs": relatedDestinations[]->slug.current,
    "relatedBlogSlugs": relatedPosts[]->slug.current,
    showAiCallout, videoCategories
  },
  "localPages": *[_type == "localPage" && !(_id in path("drafts.**"))] | order(order asc) {
    "slug": slug.current, title, metaTitle, metaDescription, "heroImg": ${HERO},
    badge, areaName, intro, officeAddress, stats[]{n, l},
    directions[]{from, how}, whyCards[]{title, desc}, services[]{name, detail}, faqs[]{q, a},
    "relatedSlugs": relatedServices[]->slug.current,
    "relatedDestSlugs": relatedDestinations[]->slug.current
  },
  "intakes": *[_id == "intakesPage"][0]{
    updated, heroTitle, heroSub, heroLead, heroCtaLabel, heroWhatsappMessage,
    nowActions[]{title, desc}, statusLabels,
    countries[]{country, flag, "slug": destination->slug.current, intakes[]{name, status, note}, visa},
    planTitle, planIntro, septemberPlan, "intakeFaqs": faqs[]{q, a},
    metaTitle, metaDescription
  },
  "calculator": *[_id == "costCalculator"][0]{
    updated, heroTitle, heroLead, disclaimer,
    countries[]{country, flag, "slug": destination->slug.current, currency, symbol,
      livingOptions[]{label, amount}, livingFromSchool, otherFunds[]{label, amount}, askTravel,
      fees[]{label, amount}, healthPerYear, rules, sourceUrl},
    "faqs": faqs[]{q, a}, metaTitle, metaDescription
  }
}`

async function query(groq) {
  const res = await fetch(`${API}?query=${encodeURIComponent(groq)}`, { signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`Sanity responded ${res.status}`)
  const json = await res.json()
  if (!json || !('result' in json)) throw new Error('Sanity returned no result')
  return json.result
}

const warn = (msg) => console.warn(`[content] WARNING: ${msg}`)
const readJSON = (file) => {
  try { return JSON.parse(fs.readFileSync(path.join(OUT, file), 'utf-8')) } catch { return null }
}
const writeJSON = (file, data) => fs.writeFileSync(path.join(OUT, file), JSON.stringify(data, null, 1))

// ---------- posts & videos ----------

const longDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
const shortDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })

function imageUrl(url, hotspot) {
  if (!url) return ''
  const params = new URLSearchParams({ w: '1200', h: '600', fit: 'crop', auto: 'format', q: '80' })
  if (hotspot) { params.set('crop', 'focalpoint'); params.set('fp-x', hotspot.x.toFixed(3)); params.set('fp-y', hotspot.y.toFixed(3)) }
  return `${url}?${params}`
}

// Portable Text span -> small rich-text segment: { t, b?, i?, href? }
function segments(block) {
  const links = Object.fromEntries((block.markDefs || []).filter(m => m._type === 'link').map(m => [m._key, m.href]))
  return (block.children || []).map(c => {
    const s = { t: c.text || '' }
    for (const m of c.marks || []) {
      if (m === 'strong') s.b = 1
      else if (m === 'em') s.i = 1
      else if (links[m]) s.href = links[m]
    }
    return s
  })
}
const plain = (segs) => segs.map(s => s.t).join('')

// Portable Text -> the site's existing { heading, body: [{ type, content }] } sections
function toSections(body = []) {
  const sections = []
  let current = null
  const push = (item) => {
    if (!current) { current = { heading: '', body: [] }; sections.push(current) }
    const last = current.body[current.body.length - 1]
    if ((item.type === 'ul' || item.type === 'ol') && last && last.type === item.type) last.content.push(item.content[0])
    else current.body.push(item)
  }
  for (const b of body) {
    if (b._type === 'callout') { push({ type: 'callout', content: b.text || '' }); continue }
    if (b._type !== 'block') continue
    const segs = segments(b)
    if (!plain(segs).trim()) continue
    if (b.style === 'h2') { current = { heading: plain(segs), body: [] }; sections.push(current); continue }
    if (b.listItem === 'bullet') push({ type: 'ul', content: [segs] })
    else if (b.listItem === 'number') push({ type: 'ol', content: [segs] })
    else if (b.style === 'h3') push({ type: 'h3', content: plain(segs) })
    else push({ type: 'p', content: segs })
  }
  return sections
}

function readTime(p, sections) {
  if (p.readTime) return p.readTime
  const text = [p.intro, ...sections.flatMap(s => [s.heading, ...s.body.map(b => JSON.stringify(b.content))])].join(' ')
  return `${Math.max(1, Math.round(text.split(/\s+/).length / 200))} min read`
}

const ytId = (url) => (url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/) || [])[1]

async function postsAndVideos() {
  const [rawPosts, rawVideos] = await Promise.all([query(POSTS_QUERY), query(VIDEOS_QUERY)])

  const posts = rawPosts.map(p => {
    const sections = toSections(p.body)
    return {
      slug: p.slug,
      title: p.title,
      metaTitle: p.metaTitle || `${p.title} | Global Gate Jadibuti`,
      metaDescription: p.metaDescription || p.excerpt,
      date: longDate(p.publishedAt),
      isoDate: p.publishedAt,
      category: p.category,
      readTime: readTime(p, sections),
      img: imageUrl(p.imgUrl, p.hotspot),
      imgAlt: p.imgAlt || p.title,
      excerpt: p.excerpt,
      intro: p.intro || '',
      sections,
      cta: p.cta || '',
    }
  })
  // a youtube.com/shorts/… link means a vertical Short; it goes in the Shorts row instead of the main grid
  const videos = rawVideos.map(v => ({ id: ytId(v.youtubeUrl), title: v.title, category: v.category, date: shortDate(v.publishedAt), uploadDate: v.publishedAt, short: /\/shorts\//.test(v.youtubeUrl) })).filter(v => v.id)

  if (!posts.length) throw new Error('No posts returned — keeping the existing files')
  writeJSON('posts.generated.json', posts)
  writeJSON('videos.generated.json', videos)
  console.log(`[content] ${posts.length} posts and ${videos.length} videos from Sanity`)
}

// ---------- page content ----------

// Drops Sanity internals (_key, _rev, _id…), nulls and empty references so the data matches the old JS objects;
// `_type` is kept only where the site needs it (home page sections).
function clean(v) {
  if (Array.isArray(v)) return v.map(clean).filter(x => x !== null && x !== undefined)
  if (v && typeof v === 'object') {
    const out = {}
    for (const [k, x] of Object.entries(v)) {
      if (k.startsWith('_') || x === null || x === undefined) continue
      out[k] = clean(x)
    }
    return out
  }
  return v
}
const str = (v) => (typeof v === 'string' ? v.trim() : '')
const arr = (v) => (Array.isArray(v) ? v : [])
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const RESERVED = new Set(['blog', 'videos', 'api', 'assets', 'globe', 'study-abroad-intakes-2027', 'study-abroad-cost-calculator', 'llms', 'index', '404'])

// Each check returns the normalised data, or throws with the reason it can't be used.
function need(obj, fields, what) {
  const missing = fields.filter(f => !str(f.split('.').reduce((o, k) => o?.[k], obj)))
  if (missing.length) throw new Error(`${what} is missing ${missing.join(', ')}`)
}

function checkSettings(raw) {
  if (!raw) throw new Error('siteSettings document not found')
  const s = clean(raw)
  need(s, ['phone', 'phoneDisplay', 'whatsapp', 'whatsappDisplay', 'email', 'address', 'hours', 'homeMeta.title', 'homeMeta.description'], 'siteSettings')
  s.whatsapp = s.whatsapp.replace(/[^\d]/g, '')
  s.socials = arr(s.socials).filter(x => str(x.href))
  s.navLinks = arr(s.navLinks).filter(x => str(x.label) && str(x.href))
  s.stats = arr(s.stats).filter(x => str(x.n))
  s.footer = { ...s.footer, servicesLinks: arr(s.footer?.servicesLinks).filter(x => str(x.label) && str(x.href)), exploreLinks: arr(s.footer?.exploreLinks).filter(x => str(x.label) && str(x.href)) }
  s.ggBot = { ...s.ggBot, tags: arr(s.ggBot?.tags) }
  s.contactForm = { destinations: arr(s.contactForm?.destinations), services: arr(s.contactForm?.services) }
  s.blogPage = s.blogPage || {}
  s.videosPage = s.videosPage || {}
  return s
}

const HOME_SECTIONS = ['homeHero', 'homeAbout', 'homeServices', 'homeAiInterview', 'homeDestinations', 'homeGoogleReviews', 'homeAwards', 'homeFaq', 'homeBlog', 'homeSessionCta', 'homeContact']
function checkHome(raw, reviews) {
  if (!raw || !Array.isArray(raw.sections)) throw new Error('homePage document or its sections not found')
  const seen = new Set()
  const sections = raw.sections.filter(s => {
    if (!HOME_SECTIONS.includes(s?._type) || seen.has(s._type)) { warn(`home page: skipped unknown or repeated section "${s?._type}"`); return false }
    seen.add(s._type)
    return true
  }).map(s => ({ _type: s._type, ...clean(s) }))
  if (!sections.some(s => s.enabled !== false)) throw new Error('home page has no enabled sections')
  if (!Array.isArray(reviews)) throw new Error('reviews query failed')
  return { sections, reviews: clean(reviews).filter(r => str(r.name) && str(r.text)) }
}

// list documents: an invalid item is left out (with a warning); an empty list falls back to the saved file
function checkList(raw, what, required, arrays) {
  if (!Array.isArray(raw)) throw new Error(`${what} query failed`)
  const slugs = new Set()
  const items = clean(raw).filter(item => {
    try { need(item, required, `${what} "${item.slug || item.title || item.country || '?'}"`) } catch (e) { warn(`${e.message} — left out`); return false }
    if (!SLUG.test(item.slug) || RESERVED.has(item.slug)) { warn(`${what} "${item.slug}": slug must be lower-case words joined by "-" and not a reserved path — left out`); return false }
    if (slugs.has(item.slug)) { warn(`${what} "${item.slug}": duplicate slug — left out`); return false }
    slugs.add(item.slug)
    for (const k of arrays) item[k] = arr(item[k])
    return true
  })
  if (!items.length) throw new Error(`no valid ${what} documents`)
  return items
}

function checkIntakes(raw) {
  if (!raw) throw new Error('intakesPage document not found')
  const p = clean(raw)
  need(p, ['updated', 'metaTitle', 'metaDescription'], 'intakesPage')
  for (const k of ['nowActions', 'countries', 'septemberPlan', 'intakeFaqs']) p[k] = arr(p[k])
  if (!p.countries.length) throw new Error('intakesPage has no countries')
  p.countries = p.countries.map(c => ({ ...c, intakes: arr(c.intakes) }))
  p.statusLabels = p.statusLabels || {}
  return p
}

const lines = (v) => arr(v).filter(x => str(x?.label) && Number.isFinite(x?.amount) && x.amount >= 0)
function checkCalculator(raw) {
  if (!raw) throw new Error('costCalculator document not found')
  const p = clean(raw)
  need(p, ['updated', 'heroTitle', 'metaTitle', 'metaDescription'], 'costCalculator')
  p.faqs = arr(p.faqs).filter(f => str(f.q) && str(f.a))
  p.countries = arr(p.countries).filter(c => {
    if (!str(c.country) || !/^[a-z]{2}$/.test(c.flag || '') || !/^[A-Z]{3}$/.test(c.currency || '') || !str(c.symbol)) { warn(`cost calculator: "${c.country || '?'}" is missing its name, flag, currency or symbol — left out`); return false }
    return true
  }).map(c => ({
    ...c,
    livingOptions: lines(c.livingOptions), otherFunds: lines(c.otherFunds), fees: lines(c.fees),
    rules: arr(c.rules).filter(str), livingFromSchool: !!c.livingFromSchool, askTravel: !!c.askTravel,
    healthPerYear: Number.isFinite(c.healthPerYear) && c.healthPerYear > 0 ? c.healthPerYear : 0,
  }))
  if (!p.countries.length) throw new Error('costCalculator has no usable countries')
  return p
}

const PARTS = {
  'site.generated.json': (r) => checkSettings(r.settings),
  'home.generated.json': (r) => checkHome(r.home, r.reviews),
  'destinations.generated.json': (r) => checkList(r.destinations, 'destination', ['slug', 'country', 'metaTitle', 'metaDescription'],
    ['stats', 'whyStudy', 'requirements', 'universities', 'steps', 'relatedSlugs', 'videoCategories']),
  'servicePages.generated.json': (r) => checkList(r.servicePages, 'servicePage', ['slug', 'title', 'metaTitle', 'metaDescription'],
    ['stats', 'quickFacts', 'sections', 'steps', 'faqs', 'relatedSlugs', 'relatedBlogSlugs', 'videoCategories']),
  'localPages.generated.json': (r) => checkList(r.localPages, 'localPage', ['slug', 'title', 'areaName', 'metaTitle', 'metaDescription'],
    ['stats', 'directions', 'whyCards', 'services', 'faqs', 'relatedSlugs', 'relatedDestSlugs']),
  'intakes.generated.json': (r) => checkIntakes(r.intakes),
  'calculator.generated.json': (r) => checkCalculator(r.calculator),
}

async function pages() {
  let result = null
  try {
    result = await query(SITE_QUERY)
    if (!result || typeof result !== 'object') throw new Error('unexpected response')
  } catch (err) {
    warn(`could not load page content from Sanity (${err.message}); every page uses its last saved content.`)
  }

  const data = {}
  const saved = []
  for (const [file, check] of Object.entries(PARTS)) {
    if (result) {
      try { data[file] = check(result); continue } catch (err) { warn(`${file}: ${err.message}; using the last saved content.`) }
    }
    saved.push(file)
    const copy = readJSON(file)
    if (!copy) throw new Error(`${file} could not be loaded from Sanity and there is no saved copy in src/data/ — cannot build`)
    data[file] = copy
  }
  // a service section needs a heading and a list of items to render
  for (const p of data['servicePages.generated.json']) p.sections = p.sections.filter(s => str(s.heading) && Array.isArray(s.items))

  // one slug can only be one page
  const taken = new Set()
  for (const file of ['destinations.generated.json', 'servicePages.generated.json', 'localPages.generated.json']) {
    data[file] = data[file].filter(p => {
      if (taken.has(p.slug)) { warn(`"${p.slug}" is used by more than one page — the one in ${file} is left out`); return false }
      taken.add(p.slug)
      return true
    })
  }

  for (const [file, d] of Object.entries(data)) writeJSON(file, d)
  // the slugs alone, so the router knows every page without loading every page's text
  writeJSON('routes.generated.json', {
    destinations: data['destinations.generated.json'].map(d => d.slug),
    services: data['servicePages.generated.json'].map(p => p.slug),
    areas: data['localPages.generated.json'].map(p => p.slug),
  })
  const n = (f) => data[f].length
  console.log(`[content] Pages: settings, home (${data['home.generated.json'].sections.length} sections, ${data['home.generated.json'].reviews.length} reviews), ` +
    `${n('destinations.generated.json')} destinations, ${n('servicePages.generated.json')} services, ${n('localPages.generated.json')} area pages, intakes, cost calculator — ` +
    (saved.length ? `saved copy used for ${saved.length === Object.keys(PARTS).length ? 'all of them' : saved.join(', ')}` : 'all from Sanity'))
}

if (OFFLINE) warn('SANITY_OFFLINE is set — not contacting Sanity, using the saved content.')

await postsAndVideos().catch(err => {
  warn(`could not refresh posts and videos from Sanity (${err.message}); using the last saved content.`)
})
await pages().catch(err => {
  console.error(`[content] ERROR: ${err.message}`)
  process.exit(1)
})
