import { useEffect } from 'react'
import { SITE_URL, HOME_META } from './data/site'

const TAGS = [
  ['meta[name="description"]', 'content', 'description'],
  ['link[rel="canonical"]', 'href', 'url'],
  ['meta[property="og:title"]', 'content', 'title'],
  ['meta[property="og:description"]', 'content', 'description'],
  ['meta[property="og:url"]', 'content', 'url'],
  ['meta[name="twitter:title"]', 'content', 'title'],
  ['meta[name="twitter:description"]', 'content', 'description'],
]

// Sets this page's title, description, canonical URL, preview tags and structured data while it is open,
// and puts the home page values back when the visitor leaves. scripts/prerender.mjs writes the same tags into the HTML.
export function usePageMeta({ path, title, description, noindex = false, ld = {} }) {
  const ldKey = JSON.stringify(ld)
  useEffect(() => {
    const values = { title, description, url: `${SITE_URL}${path}` }
    const home = { ...HOME_META, url: `${SITE_URL}/` }
    const apply = (v) => TAGS.forEach(([sel, attr, key]) => document.querySelector(sel)?.setAttribute(attr, v[key]))
    document.title = title
    apply(values)

    let robots = null
    if (noindex) {
      robots = document.querySelector('meta[name="robots"]') || Object.assign(document.createElement('meta'), { name: 'robots' })
      robots.setAttribute('content', 'noindex')
      document.head.appendChild(robots)
    }

    const scripts = Object.entries(JSON.parse(ldKey)).map(([id, data]) => {
      let s = document.getElementById(id)
      if (!s) { s = document.createElement('script'); s.id = id; s.type = 'application/ld+json'; document.head.appendChild(s) }
      s.textContent = JSON.stringify(data)
      return s
    })

    window.scrollTo(0, 0)
    return () => {
      document.title = home.title
      apply(home)
      robots?.remove()
      scripts.forEach(s => s.remove())
    }
  }, [path, title, description, noindex, ldKey])
}
