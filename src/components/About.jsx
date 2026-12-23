import { STATS } from '../data/site'

// The photo badges show the headline numbers from site settings with a one-word label:
// first word, upper case ("Students placed" → STUDENTS), with long words shortened.
const SHORT = { UNIVERSITIES: 'UNIS' }
const badge = (label = '') => {
  const word = label.trim().split(/\s+/)[0].toUpperCase()
  return SHORT[word] || word
}

// text from the home page's "About" section in Sanity
export default function About({ label, title, lead, features = [], ctaLabel, imageUrl, imageAlt = '' }) {
  return (
    <section className="section" id="about">
      <div className="wrap about">
        <div className="about-media">
          {imageUrl && <img src={imageUrl} alt={imageAlt} loading="lazy" width="900" height="1100" />}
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
