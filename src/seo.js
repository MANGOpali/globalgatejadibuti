import { useEffect } from 'react'
import { SITE_URL, HOME_META, DEFAULT_IMAGE } from './data/site'

const TAGS = [
  ['meta[name="description"]', 'content', 'description'],
  ['link[rel="canonical"]', 'href', 'url'],
  ['meta[property="og:title"]', 'content', 'title'],
  ['meta[property="og:description"]', 'content', 'description'],
  ['meta[property="og:url"]', 'content', 'url'],
  ['meta[property="og:image"]', 'content', 'image'],
  ['meta[name="twitter:title"]', 'content', 'title'],
  ['meta[name="twitter:description"]', 'content', 'description'],
  ['meta[name="twitter:image"]', 'content', 'image'],
]

// Sets this page's title, description, canonical URL, preview tags and structured data while it is open,
// and puts the home page values back when the visitor leaves. scripts/prerender.mjs writes the same tags into the HTML.
// Pass null (e.g. while a page's data is missing) to do nothing.
export function usePageMeta(meta) {
  const key = meta ? JSON.stringify({ ld: {}, ...meta }) : ''
  useEffect(() => {
    if (!key) return
    const { path, title, description, image, ld } = JSON.parse(key)
    const values = { title, description, url: `${SITE_URL}${path}`, image: image || DEFAULT_IMAGE }
    const home = { ...HOME_META, url: `${SITE_URL}/`, image: DEFAULT_IMAGE }
    const apply = (v) => TAGS.forEach(([sel, attr, k]) => document.querySelector(sel)?.setAttribute(attr, v[k]))
    document.title = title
    apply(values)

    const scripts = Object.entries(ld).filter(([, data]) => data).map(([id, data]) => {
      let s = document.getElementById(id)
      if (!s) { s = document.createElement('script'); s.id = id; s.type = 'application/ld+json'; document.head.appendChild(s) }
      s.textContent = JSON.stringify(data)
      return s
    })

    window.scrollTo(0, 0)
    return () => {
      document.title = home.title
      apply(home)
      scripts.forEach(s => s.remove())
    }
  }, [key])
}
