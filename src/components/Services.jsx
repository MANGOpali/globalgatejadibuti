import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { SectionHead } from './ui'

// card colours by position, rows of three
const TONES = ['', 'navy', 'red', '', 'navy', '']

// text from the home page's "Services" section in Sanity
export default function Services({ label, title, aside, items = [] }) {
  const cards = items.map((s, i) => ({ ...s, n: String(i + 1).padStart(2, '0'), tone: TONES[i % TONES.length] }))
  const rows = []
  for (let i = 0; i < cards.length; i += 3) rows.push(cards.slice(i, i + 3))

  return (
    <section className="section" id="services">
      <div className="wrap section-rule">
        <SectionHead label={label} title={title} aside={aside} />
        <div className="svc-rows">
          {rows.map((row, r) => (
            <div className="svc-row" key={r}>
              {row.map((s, i) => (
                <Fragment key={s.n}>
                  {i > 0 && <div className="conn" aria-hidden="true"><i className={s.tone === 'navy' ? 'red' : ''} /></div>}
                  <div className={`svc-card ${s.tone}`}>
                    <span className="n">{s.n}</span>
                    <h3>{s.title}</h3>
                    <p>{s.desc}</p>
                    {s.cta && (s.href?.startsWith('/')
                      ? <Link to={s.href} className="chip-btn">{s.cta}</Link>
                      : <a href={s.href || '#contact'} className="chip-btn">{s.cta}</a>)}
                  </div>
                </Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
