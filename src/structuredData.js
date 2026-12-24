// Structured data (JSON-LD) shared by the pages (set while the page is open) and scripts/prerender.mjs
// (written into the HTML). Plain JS with no imports, so the build scripts can load it in Node as well.
export const SITE_URL = 'https://www.globalgateconsultancyjadibuti.com.np'
export const ORG_NAME = 'Global Gate Educational Consultancy — Jadibuti Branch'
export const INTAKES_PATH = '/study-abroad-intakes-2027'
export const CALC_PATH = '/study-abroad-cost-calculator'
// "Study in the UK", not "Study in United Kingdom"
export const countryLabel = (c = '') => (c === 'United Kingdom' ? 'the UK' : c === 'United States' ? 'the USA' : c)

// "01-5253297" -> "+977-1-5253297"; "9779862349049" -> "+977-9862349049"
export const intlPhone = (value = '') => {
  const v = String(value).trim()
  if (v.startsWith('+')) return v
  if (/^977\d/.test(v.replace(/\D/g, ''))) return `+977-${v.replace(/\D/g, '').slice(3)}`
  return `+977-${v.replace(/^0/, '').replace(/\s+/g, '-')}`
}

export const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
})

export const faqLd = (faqs) => faqs?.length ? {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
} : null

const HOME = { name: 'Home', url: `${SITE_URL}/` }

export const destinationLd = (d) => ({
  'dest-breadcrumb-ld': breadcrumbLd([HOME, { name: 'Destinations', url: `${SITE_URL}/#destinations` }, { name: `Study in ${d.country}`, url: `${SITE_URL}/${d.slug}` }]),
  'dest-edu-ld': {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: ORG_NAME,
    url: SITE_URL,
    description: d.metaDescription,
    address: { '@type': 'PostalAddress', addressLocality: 'Jadibuti, Kathmandu', addressCountry: 'NP' },
  },
})

export const serviceLd = (s) => ({
  'sp-breadcrumb-ld': breadcrumbLd([HOME, { name: 'Services', url: `${SITE_URL}/#services` }, { name: s.title, url: `${SITE_URL}/${s.slug}` }]),
  'sp-faq-ld': faqLd(s.faqs),
})

// settings = the siteSettings document (phone and opening hours)
export const localLd = (l, settings) => ({
  'lp-breadcrumb-ld': breadcrumbLd([HOME, { name: l.title, url: `${SITE_URL}/${l.slug}` }]),
  'lp-localbiz-ld': {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: ORG_NAME,
    url: `${SITE_URL}/`,
    telephone: intlPhone(settings.phoneDisplay || settings.phone),
    address: { '@type': 'PostalAddress', streetAddress: 'Jadibuti, Near Jadibuti Bus Park', addressLocality: 'Kathmandu', addressCountry: 'NP' },
    areaServed: l.areaName,
    openingHours: settings.openingHours || 'Su-Fr 08:00-18:00',
    description: l.metaDescription,
  },
  'lp-faq-ld': faqLd(l.faqs),
})

export const intakesLd = (faqs) => ({
  'intakes-breadcrumb-ld': breadcrumbLd([HOME, { name: 'Intakes 2027', url: `${SITE_URL}${INTAKES_PATH}` }]),
  'intakes-faq-ld': faqLd(faqs),
})

// calc = the costCalculator document (calculator.generated.json)
export const calculatorLd = (calc) => ({
  'calc-breadcrumb-ld': breadcrumbLd([HOME, { name: 'Cost calculator', url: `${SITE_URL}${CALC_PATH}` }]),
  'calc-app-ld': {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: calc.heroTitle,
    url: `${SITE_URL}${CALC_PATH}`,
    description: calc.metaDescription,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'NPR' },
    provider: { '@type': 'EducationalOrganization', name: ORG_NAME, url: `${SITE_URL}/` },
  },
  'calc-faq-ld': faqLd(calc.faqs),
})
