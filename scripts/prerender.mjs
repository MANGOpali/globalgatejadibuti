// Runs after `vite build`. Writes one HTML file per route (dist/blog/<slug>.html, dist/study-in-uk-from-nepal.html, …)
// with that page's own <title>, description, canonical URL, Open Graph / Twitter preview tags and structured data,
// so Google and link previews (WhatsApp, Facebook, LinkedIn) see the right details without running JavaScript.
// Each page's body is also rendered to real HTML (dist-ssr/entry-server.js, built with `vite build --ssr`), so crawlers
// that don't run JavaScript (Bing, AI search, previews) see the full text; the browser app hydrates on top of it.
// vercel.json rewrites /path to /path.html; anything else gets 404.html.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { SITE_URL as SITE, ORG_NAME as ORG, INTAKES_PATH, CALC_PATH, breadcrumbLd as breadcrumb, destinationLd, serviceLd, localLd, intakesLd, calculatorLd } from '../src/structuredData.js'

const DIST = path.resolve('dist')
const LOGO = `${SITE}/global_gate.png`

const load = async (file) => import(pathToFileURL(path.resolve(file)).href)
// page content from Sanity, saved by scripts/fetch-content.mjs — the same files the app was built from
const data = (file) => JSON.parse(fs.readFileSync(path.resolve('src/data', file), 'utf-8'))
const settings = data('site.generated.json')
const destinations = data('destinations.generated.json')
const servicePages = data('servicePages.generated.json')
const localPages = data('localPages.generated.json')
const intakes = data('intakes.generated.json')
const calculator = data('calculator.generated.json')
const posts = data('posts.generated.json')
const videos = data('videos.generated.json')
const DEFAULT_IMAGE = settings.homeMeta.ogImage || `${SITE}/hearder.webp`

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8')
const { renderRoute } = await load('dist-ssr/entry-server.js')
const withBody = async (html, route) => html.replace('<div id="root"></div>', `<div id="root">${await renderRoute(route)}</div>`)

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

async function render({ route, title, description, image, type = 'website', ld = {}, extraHead = '' }) {
  const url = `${SITE}${route}`
  let html = template
  const meta = (attr, key, value) => {
    const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`)
    html = re.test(html) ? html.replace(re, `$1${esc(value)}$2`) : html.replace('</head>', `    <meta ${attr}="${key}" content="${esc(value)}" />\n  </head>`)
  }
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
  meta('name', 'description', description)
  meta('property', 'og:type', type)
  meta('property', 'og:url', url)
  meta('property', 'og:title', title)
  meta('property', 'og:description', description)
  meta('property', 'og:image', image || DEFAULT_IMAGE)
  meta('name', 'twitter:title', title)
  meta('name', 'twitter:description', description)
  meta('name', 'twitter:image', image || DEFAULT_IMAGE)
  // the home page FAQ markup only belongs on the home page
  html = html.replace(/\s*<!-- JSON-LD Structured Data: FAQ Page[\s\S]*?<\/script>/, '')
  // same ids the pages use at runtime, so the app reuses these tags instead of adding duplicates
  const scripts = Object.entries(ld).filter(([, v]) => v)
    .map(([id, v]) => `    <script type="application/ld+json" id="${id}">${JSON.stringify(v).replace(/</g, '\\u003c')}</script>`).join('\n')
  html = html.replace('</head>', `${extraHead}${scripts}\n  </head>`)

  const file = path.join(DIST, `${route.replace(/^\//, '')}.html`)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, await withBody(html, route))
}

const pages = []

pages.push({
  route: '/blog',
  title: settings.blogPage.metaTitle,
  description: settings.blogPage.metaDescription,
})

pages.push({
  route: '/videos',
  title: settings.videosPage.metaTitle,
  description: settings.videosPage.metaDescription,
  image: videos[0] ? `https://img.youtube.com/vi/${videos[0].id}/hqdefault.jpg` : DEFAULT_IMAGE,
  ld: {
    'video-schema': {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Study Abroad Video Guides — Global Gate Jadibuti',
      url: `${SITE}/videos`,
      itemListElement: videos.map((v, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'VideoObject',
          name: v.title,
          description: v.title,
          thumbnailUrl: `https://img.youtube.com/vi/${v.id}/maxresdefault.jpg`,
          uploadDate: v.uploadDate,
          embedUrl: `https://www.youtube.com/embed/${v.id}`,
          url: `https://www.youtube.com/watch?v=${v.id}`,
          publisher: { '@type': 'Organization', name: 'Global Gate Educational Consultancy Jadibuti', url: SITE },
        },
      })),
    },
  },
})

pages.push({ route: INTAKES_PATH, title: intakes.metaTitle, description: intakes.metaDescription, ld: intakesLd(intakes.intakeFaqs) })
pages.push({ route: CALC_PATH, title: calculator.metaTitle, description: calculator.metaDescription, ld: calculatorLd(calculator) })

for (const p of posts) {
  const url = `${SITE}/blog/${p.slug}`
  pages.push({
    route: `/blog/${p.slug}`,
    title: p.metaTitle,
    description: p.metaDescription,
    image: p.img || DEFAULT_IMAGE,
    type: 'article',
    extraHead: `    <meta property="article:published_time" content="${esc(p.isoDate)}" />\n    <meta property="article:section" content="${esc(p.category)}" />\n`,
    ld: {
      'article-ld': {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: p.title,
        description: p.metaDescription,
        image: p.img,
        datePublished: p.isoDate,
        mainEntityOfPage: url,
        author: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: ORG, url: SITE },
        publisher: { '@type': 'Organization', name: 'Global Gate Educational Consultancy', logo: { '@type': 'ImageObject', url: LOGO } },
      },
      'breadcrumb-ld': breadcrumb([{ name: 'Home', url: `${SITE}/` }, { name: 'Blog', url: `${SITE}/blog` }, { name: p.title, url }]),
    },
  })
}

// destination, service and area pages: one per document in Sanity, with the same structured data the page sets at runtime
for (const d of destinations) pages.push({ route: `/${d.slug}`, title: d.metaTitle, description: d.metaDescription, image: d.heroImg, ld: destinationLd(d) })
for (const s of servicePages) pages.push({ route: `/${s.slug}`, title: s.metaTitle, description: s.metaDescription, image: s.heroImg, ld: serviceLd(s) })
for (const l of localPages) pages.push({ route: `/${l.slug}`, title: l.metaTitle, description: l.metaDescription, image: l.heroImg, ld: localLd(l, settings) })

for (const p of pages) await render(p)

// the home page keeps the head from index.html as it is
fs.writeFileSync(path.join(DIST, 'index.html'), await withBody(template, '/'))

// Unknown addresses: Vercel serves 404.html with a real 404 status; the app then shows its "wrong turn" page.
const notFound = template
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Page Not Found | Global Gate Jadibuti</title>')
  .replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>')
fs.writeFileSync(path.join(DIST, '404.html'), notFound)
fs.rmSync(path.resolve('dist-ssr'), { recursive: true, force: true })
console.log(`[prerender] Wrote ${pages.length + 1} page files with their own text, title, description and preview tags`)
