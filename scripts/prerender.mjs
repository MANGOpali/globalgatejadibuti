// Runs after `vite build`. Writes one HTML file per route (dist/blog/<slug>.html, dist/study-in-uk-from-nepal.html, …)
// with that page's own <title>, description, canonical URL, Open Graph / Twitter preview tags and structured data,
// so Google and link previews (WhatsApp, Facebook, LinkedIn) see the right details without running JavaScript.
// Each page's body is also rendered to real HTML (dist-ssr/entry-server.js, built with `vite build --ssr`), so crawlers
// that don't run JavaScript (Bing, AI search, previews) see the full text; the browser app hydrates on top of it.
// vercel.json rewrites /path to /path.html; anything else gets 404.html.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SITE = 'https://www.globalgateconsultancyjadibuti.com.np'
const DIST = path.resolve('dist')
const LOGO = `${SITE}/global_gate.png`
const DEFAULT_IMAGE = `${SITE}/hearder.webp`
const ORG = 'Global Gate Educational Consultancy — Jadibuti Branch'

const load = async (file) => import(pathToFileURL(path.resolve(file)).href)
const { destinations } = await load('src/data/destinations.js')
const { servicePages } = await load('src/data/servicePages.js')
const { localPages } = await load('src/data/localPages.js')
const { INTAKES_PATH, INTAKES_META, intakesLd } = await load('src/data/intakes.js')
const { REVIEW_PATH, REVIEW_META } = await load('src/data/reviewPage.js')
const posts = JSON.parse(fs.readFileSync(path.resolve('src/data/posts.generated.json'), 'utf-8'))
const videos = JSON.parse(fs.readFileSync(path.resolve('src/data/videos.generated.json'), 'utf-8'))

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8')
const { renderRoute } = await load('dist-ssr/entry-server.js')
const withBody = async (html, route) => html.replace('<div id="root"></div>', `<div id="root">${await renderRoute(route)}</div>`)

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const breadcrumb = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
})
const faqSchema = (faqs) => faqs?.length ? {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
} : null

async function render({ route, title, description, image = DEFAULT_IMAGE, type = 'website', ld = {}, extraHead = '' }) {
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
  meta('property', 'og:image', image)
  meta('name', 'twitter:title', title)
  meta('name', 'twitter:description', description)
  meta('name', 'twitter:image', image)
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
  title: 'Study Abroad Blog — Visa Guides & Tips for Nepali Students | Global Gate',
  description: "Visa guides, costs, scholarships, IELTS/PTE tips and university advice for Nepali students heading to the UK, Australia, Canada, Japan, Korea and more.",
})

pages.push({
  route: '/videos',
  title: 'Study Abroad Videos for Nepali Students | Global Gate Jadibuti',
  description: 'Short tips and full videos on UK, Australia, Japan and Korea student visas, Pre-CAS interviews and IELTS — from Global Gate Jadibuti, Kathmandu.',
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

pages.push({ route: INTAKES_PATH, ...INTAKES_META, ld: intakesLd() })

// printable review card: reachable by link/QR, kept out of search results
pages.push({ route: REVIEW_PATH, ...REVIEW_META, extraHead: '    <meta name="robots" content="noindex" />\n' })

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
        author: { '@type': 'Organization', name: ORG, url: SITE },
        publisher: { '@type': 'Organization', name: 'Global Gate Educational Consultancy', logo: { '@type': 'ImageObject', url: LOGO } },
      },
      'breadcrumb-ld': breadcrumb([{ name: 'Home', url: `${SITE}/` }, { name: 'Blog', url: `${SITE}/blog` }, { name: p.title, url }]),
    },
  })
}

for (const d of destinations) {
  const url = `${SITE}/${d.slug}`
  pages.push({
    route: `/${d.slug}`,
    title: d.metaTitle,
    description: d.metaDescription,
    image: d.heroImg,
    ld: {
      'dest-breadcrumb-ld': breadcrumb([{ name: 'Home', url: `${SITE}/` }, { name: 'Destinations', url: `${SITE}/#destinations` }, { name: `Study in ${d.country}`, url }]),
      'dest-edu-ld': {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: ORG,
        url: SITE,
        description: d.metaDescription,
        address: { '@type': 'PostalAddress', addressLocality: 'Jadibuti, Kathmandu', addressCountry: 'NP' },
      },
    },
  })
}

for (const s of servicePages) {
  const url = `${SITE}/${s.slug}`
  pages.push({
    route: `/${s.slug}`,
    title: s.metaTitle,
    description: s.metaDescription,
    image: s.heroImg,
    ld: {
      'sp-breadcrumb-ld': breadcrumb([{ name: 'Home', url: `${SITE}/` }, { name: 'Services', url: `${SITE}/#services` }, { name: s.title, url }]),
      'sp-faq-ld': faqSchema(s.faqs),
    },
  })
}

for (const l of localPages) {
  const url = `${SITE}/${l.slug}`
  pages.push({
    route: `/${l.slug}`,
    title: l.metaTitle,
    description: l.metaDescription,
    image: l.heroImg,
    ld: {
      'lp-breadcrumb-ld': breadcrumb([{ name: 'Home', url: `${SITE}/` }, { name: l.title, url }]),
      'lp-localbiz-ld': {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: ORG,
        url: `${SITE}/`,
        telephone: '+977-1-5253297',
        address: { '@type': 'PostalAddress', streetAddress: 'Jadibuti, Near Jadibuti Bus Park', addressLocality: 'Kathmandu', addressCountry: 'NP' },
        areaServed: l.areaName,
        openingHours: 'Su-Fr 08:00-18:00',
        description: l.metaDescription,
      },
      'lp-faq-ld': faqSchema(l.faqs),
    },
  })
}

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
