import { ArrowRight } from './ui'
import { waLink } from '../data/site'

// number colours by position
const COLORS = ['#C8202F', '#1B3A6B', '#0E1424']

// text from the home page's "Free session" section in Sanity
export default function SessionCta({ label, title, text, ctaLabel, note, cardLabel, duration, steps = [], walkInText, whatsappLabel }) {
  return (
    <section className="section" style={{ paddingTop: 88, paddingLeft: 24, paddingRight: 24 }}>
      <div className="wrap-wide cta-band">
        <div className="copy">
          {label && <span className="mono">{label}</span>}
          <h2 className="h2">{title}</h2>
          {text && <p>{text}</p>}
          <div className="row">
            {ctaLabel && <a href="#contact" className="btn btn-dark">{`${ctaLabel} `}<ArrowRight /></a>}
            {note && <>
              <span className="sep" aria-hidden="true" />
              <span style={{ fontSize: 14 }}>{note}</span>
            </>}
          </div>
        </div>
        <div className="session-card">
          <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>{cardLabel}</span><span>{duration}</span></div>
          <ol>
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="num" style={{ background: COLORS[i % COLORS.length] }}>{String(i + 1).padStart(2, '0')}</span>
                <span><b>{s.title}</b><span>{s.text}</span></span>
              </li>
            ))}
          </ol>
          {(walkInText || whatsappLabel) && (
            <div style={{ fontSize: 14, color: 'var(--muted)' }}>
              {walkInText ? `${walkInText} ` : ''}{whatsappLabel && <a href={waLink()} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--red)', fontWeight: 600 }}>{whatsappLabel}</a>}.
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
