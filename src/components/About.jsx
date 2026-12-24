import { useEffect, useState } from 'react'
import { STATS } from '../data/site'

// The photo badges show the headline numbers from site settings with a one-word label:
// first word, upper case ("Students placed" → STUDENTS), with long words shortened.
const SHORT = { UNIVERSITIES: 'UNIS' }
const badge = (label = '') => {
  const word = label.trim().split(/\s+/)[0].toUpperCase()
  return SHORT[word] || word
}

const EVERY_MS = 5000

// text from the home page's "About" section in Sanity. Two or more "Slideshow photos" fade from one to the next
// every 5 seconds (paused while hovered or focused, and never automatic for people who turn off motion);
// otherwise the single photo shows as before.
export default function About({ label, title, lead, features = [], ctaLabel, imageUrl, imageAlt = '', photos = [] }) {
  const slides = (photos || []).filter(p => p?.url)
  const list = slides.length >= 2 ? slides : imageUrl ? [{ url: imageUrl, alt: imageAlt }] : []
  const many = list.length > 1
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const go = (step) => setAt(n => (n + step + list.length) % list.length)

  useEffect(() => {
    if (!many || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setAt(n => (n + 1) % list.length), EVERY_MS)
    return () => clearInterval(t)
  }, [many, paused, list.length])

  return (
    <section className="section" id="about">
      <div className="wrap about">
        <div
          className="about-media"
          {...(many && {
            role: 'region',
            'aria-roledescription': 'carousel',
            'aria-label': 'Photos of our consultancy',
            onMouseEnter: () => setPaused(true),
            onMouseLeave: () => setPaused(false),
            onFocus: () => setPaused(true),
            onBlur: () => setPaused(false),
          })}
        >
          {list.map((p, i) => (
            <img
              key={p.url}
              src={p.url}
              alt={p.alt || ''}
              className={i === at ? 'on' : undefined}
              aria-hidden={many && i !== at ? true : undefined}
              loading="lazy"
              width="900"
              height="1100"
            />
          ))}
          {many && (
            <div className="about-nav">
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo">‹</button>
              <span aria-live={paused ? 'polite' : 'off'}>{at + 1} / {list.length}</span>
              <button type="button" onClick={() => go(1)} aria-label="Next photo">›</button>
            </div>
          )}
          <div className="about-stats">
            {STATS.map(s => <div key={s.n + s.l}><b>{s.n}</b><span>{badge(s.l)}</span></div>)}
          </div>
        </div>
        <div className="about-copy">
          {label && <span className="mono">{label}</span>}
          <h2 className="h2">{title}</h2>
          {lead && <p className="lead">{lead}</p>}
          <ul className="feature-list">
            {features.map((f, i) => (
              <li key={f.title}><span className="n">{String(i + 1).padStart(2, '0')}</span><div><b>{f.title}</b><p>{f.desc}</p></div></li>
            ))}
          </ul>
          {ctaLabel && <a href="#contact" className="btn btn-navy" style={{ alignSelf: 'flex-start' }}>{ctaLabel}</a>}
        </div>
      </div>
    </section>
  )
}
