import { Link } from 'react-router-dom'
import { destinations } from '../data/destinations'
import { STATS } from '../data/site'
import { SectionHead } from './ui'

const resize = (url = '') => url.replace(/w=\d+&h=\d+/, 'w=700&h=520')

// one card per destination page in Sanity (in its order): country, tagline, first two numbers, hero image
const cards = [
  ...destinations.map((d, i) => ({
    key: d.slug,
    to: `/${d.slug}`,
    country: d.country,
    role: d.tagline,
    facts: d.stats.slice(0, 2).map(s => `${s.n} ${s.l}`).join('\n').toUpperCase(),
    img: resize(d.heroImg),
    alt: `Study in ${d.country}`,
    dot: i === 0 ? '#C8202F' : '#1B3A6B',
  })),
]

// "Students placed" → students<br />placed
const stacked = (label = '') => label.toLowerCase().split(/\s+/).flatMap((w, i) => (i ? [<br key={i} />, w] : [w]))

// text from the home page's "Destinations" section in Sanity; the two numbers are the first two site-wide stats
export default function Destinations({ label, title, aside }) {
  return (
    <section className="section" id="destinations">
      <div className="wrap section-rule">
        <SectionHead label={label} title={title} aside={aside}>
          <div className="stat-pair">
            {STATS.slice(0, 2).map(s => <div key={s.n + s.l}><b>{s.n}</b><span>{stacked(s.l)}</span></div>)}
          </div>
        </SectionHead>
        <div className="grid grid-240">
          {cards.map(c => {
            const inner = (
              <>
                <div className="img">{c.img && <img src={c.img} alt={c.alt} loading="lazy" width="700" height="520" />}</div>
                <div className="body">
                  <div className="top"><span>{c.country}</span><i style={{ background: c.dot }} /></div>
                  <span className="mono" style={{ color: 'var(--muted)' }}>{c.role}</span>
                  <span className="facts">{c.facts}</span>
                </div>
              </>
            )
            return c.to
              ? <Link key={c.key} to={c.to} className="dest-card">{inner}</Link>
              : <a key={c.key} href={c.href} className="dest-card">{inner}</a>
          })}
        </div>
      </div>
    </section>
  )
}
