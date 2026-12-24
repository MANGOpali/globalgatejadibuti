// Writes dist/llms.txt: a plain summary of the business and its pages for AI assistants (ChatGPT, Claude,
// Perplexity, Gemini…), following the llms.txt convention (https://llmstxt.org). Built from the same Sanity content
// as the pages (src/data/*.generated.json), so it stays current with every publish. Runs after prerender.
import fs from 'node:fs'
import path from 'node:path'
import { SITE_URL, ORG_NAME, INTAKES_PATH, CALC_PATH, intlPhone, countryLabel } from '../src/structuredData.js'

const data = (file) => JSON.parse(fs.readFileSync(path.resolve('src/data', file), 'utf-8'))
const settings = data('site.generated.json')
const destinations = data('destinations.generated.json')
const servicePages = data('servicePages.generated.json')
const localPages = data('localPages.generated.json')
const posts = data('posts.generated.json')
const intakes = data('intakes.generated.json')
const calculator = data('calculator.generated.json')

const oneLine = (s = '') => String(s).replace(/\s+/g, ' ').trim()
const link = (title, route, note) => `- [${oneLine(title)}](${SITE_URL}${route})${note ? `: ${oneLine(note)}` : ''}`
const countries = destinations.map(d => countryLabel(d.country))
const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join(''))
const areas = [...new Set(localPages.map(l => l.areaName).filter(Boolean))]

const out = [
  `# ${ORG_NAME}`,
  '',
  `> Study abroad consultancy in Jadibuti, Kathmandu, Nepal. Helps Nepali students study in ${list(countries)}: free counselling, university and course choice, applications, student visas, scholarships, and IELTS and PTE classes.`,
  '',
  '## Contact',
  '',
  `- Address: ${oneLine(settings.address)}, Nepal`,
  `- Phone: ${intlPhone(settings.phoneDisplay || settings.phone)}`,
  `- WhatsApp: ${intlPhone(settings.whatsapp)}`,
  `- Email: ${settings.email}`,
  `- Opening hours: ${oneLine(settings.hours)}${settings.hoursNote ? ` (${oneLine(settings.hoursNote)})` : ''}`,
  settings.mapsUrl && `- Google Maps: ${settings.mapsUrl}`,
  `- Website: ${SITE_URL}/`,
  '- First counselling session: free, in the office or on WhatsApp',
  `- Areas served: ${list(['Kathmandu', ...areas.filter(a => a !== 'Kathmandu')])}; students from anywhere in Nepal can book online`,
  '',
  '## Study destinations',
  '',
  ...destinations.map(d => link(`Study in ${countryLabel(d.country)} from Nepal`, `/${d.slug}`, d.metaDescription)),
  '',
  '## Services and classes',
  '',
  ...servicePages.map(s => link(s.title.split(' — ')[0], `/${s.slug}`, s.metaDescription)),
  '',
  '## Free tools',
  '',
  link(calculator.heroTitle, CALC_PATH, `${calculator.metaDescription} Figures checked ${calculator.updated}.`),
  link('Study abroad intakes 2027', INTAKES_PATH, `${intakes.metaDescription} Updated ${intakes.updated}.`),
  '',
  '## Local pages',
  '',
  ...localPages.map(l => link(l.title, `/${l.slug}`, l.metaDescription)),
  '',
  '## Guides',
  '',
  ...[...posts].sort((a, b) => String(b.isoDate).localeCompare(String(a.isoDate))).map(p => link(p.title, `/blog/${p.slug}`, p.metaDescription)),
  '',
  '## Optional',
  '',
  link('Videos and Shorts', '/videos', 'Student visa interview practice, country guides and updates, mostly in Nepali.'),
  ...settings.socials.map(s => `- [${s.label}](${s.href})`),
  '',
].filter(x => x !== false && x !== undefined && x !== null)

fs.writeFileSync(path.resolve('dist/llms.txt'), out.join('\n'))
console.log(`[llms] Wrote dist/llms.txt (${destinations.length} destinations, ${servicePages.length} services, ${posts.length} guides)`)
