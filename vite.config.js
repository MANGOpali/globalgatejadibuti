import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { SITE_URL as BASE_URL, INTAKES_PATH, CALC_PATH } from './src/structuredData.js'
import { applyHomeHead, loadContent } from './scripts/home-head.mjs'

// content comes from Sanity via scripts/fetch-content.mjs (src/data/*.generated.json)
const readData = (file) => JSON.parse(fs.readFileSync(path.resolve('src/data', file), 'utf-8'))

// index.html's home title, description and structured data from the site settings
function homeHeadPlugin() {
  return {
    name: 'home-head-from-content',
    transformIndexHtml: { order: 'pre', handler: (html) => applyHomeHead(html, loadContent()) },
  }
}

function sitemapPlugin() {
  return {
    name: 'generate-sitemap',
    closeBundle() {
      const posts = readData('posts.generated.json')
      const slugs = posts.map(p => p.slug)
      const dates = posts.map(p => p.isoDate)

      const today = new Date().toISOString().split('T')[0]
      const page = (route, priority, changefreq = 'monthly') => ({ loc: `${BASE_URL}${route}`, lastmod: today, changefreq, priority })

      // every destination / service / area page in Sanity gets its entry automatically
      const staticUrls = [
        page('/', '1.0'),
        page('/blog', '0.9', 'weekly'),
        page('/videos', '0.8', 'weekly'),
        page(INTAKES_PATH, '0.9'),
        page(CALC_PATH, '0.9'),
        ...readData('destinations.generated.json').map(d => page(`/${d.slug}`, '0.9')),
        ...readData('servicePages.generated.json').map(s => page(`/${s.slug}`, '0.9')),
        ...readData('localPages.generated.json').map(l => page(`/${l.slug}`, '0.8')),
      ]

      const postUrls = slugs.map((slug, i) => ({
        loc: `${BASE_URL}/blog/${slug}`,
        lastmod: dates[i] || today,
        changefreq: 'monthly',
        priority: '0.8',
      }))

      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...[...staticUrls, ...postUrls].map(u =>
          `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
        ),
        '</urlset>',
      ].join('\n')

      // write into the build output (what gets deployed) and public/ (for local dev)
      fs.writeFileSync(path.resolve('public/sitemap.xml'), xml)
      if (fs.existsSync(path.resolve('dist'))) fs.writeFileSync(path.resolve('dist/sitemap.xml'), xml)
      console.log(`[sitemap] Generated ${staticUrls.length + postUrls.length} URLs → dist/sitemap.xml`)
    },
  }
}

export default defineConfig({
  plugins: [react(), homeHeadPlugin(), sitemapPlugin()],
  server: {
    port: 5000,
  },
})
