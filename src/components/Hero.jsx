import { Link } from 'react-router-dom'
import HeroGlobe from './HeroGlobe'
import { Accent, ArrowRight } from './ui'
import { GLOBE_DESTINATIONS } from '../data/site'

// text from the home page's "Hero" section in Sanity; the globe, strip and legend stay in code
export default function Hero({ kicker, title, subtitle, primaryCtaLabel, secondaryCtaLabel }) {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-grid">
        <div className="hero-copy">
          {kicker && <div className="hero-kicker">{kicker}</div>}
          <h1 className="h1" id="hero-title"><Accent text={title} className="accent" /></h1>
          {subtitle && <p className="hero-sub">{subtitle}</p>}
          <div className="hero-actions">
            {primaryCtaLabel && <a href="#contact" className="btn btn-red">{`${primaryCtaLabel} `}<ArrowRight /></a>}
            {secondaryCtaLabel && <a href="#destinations" className="link-u">{secondaryCtaLabel}</a>}
          </div>
        </div>
        <div className="hero-globe">
          <HeroGlobe />
        </div>
      </div>
      <div className="hero-strip">
        <span style={{ display: 'flex', alignItems: 'center', gap: 20 }}>01 / {String(GLOBE_DESTINATIONS.length).padStart(2, '0')} <span className="rule" /> DRAG TO SPIN · CLICK A COUNTRY</span>
        <span className="legend">
          <span><i style={{ background: '#EF4444' }} />NEPAL</span>
          {GLOBE_DESTINATIONS.map(d => d.to.startsWith('/#')
            ? <a key={d.code} href={d.to}><i style={{ background: d.color }} />{d.name.toUpperCase()}</a>
            : <Link key={d.code} to={d.to}><i style={{ background: d.color }} />{d.name.toUpperCase()}</Link>)}
        </span>
      </div>
    </section>
  )
}
