import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { ArrowRight, Crumbs, SectionHead, NumCards, Steps, CtaSlim, FaqList } from '../components/ui'
import { waLink } from '../data/site'
import { countries, nowActions, septemberPlan, intakeFaqs, UPDATED, STATUS_LABEL, INTAKES_PATH, INTAKES_META, intakesLd } from '../data/intakes'
import { usePageMeta } from '../seo'

export default function IntakesPage() {
  usePageMeta({ path: INTAKES_PATH, ...INTAKES_META, ld: intakesLd() })

  return (
    <Layout>
      <section className="wrap page-hero">
        <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Intakes 2027' }]} />
        <div className="page-hero-copy" style={{ maxWidth: 820 }}>
          <span className="chip-red">Updated {UPDATED}</span>
          <h1 className="h1">Study abroad intakes 2027.</h1>
          <p className="hero-sub">When each country takes students, what is still open, and when to apply from Nepal.</p>
          <p className="lead">The September 2027 intake for the UK, Canada and the USA is open now, as are July 2027 for Australia and New Zealand and October 2027 for Japan. Deadlines differ by university, so treat these as typical windows and ask us for the exact date for your course.</p>
          <div className="hero-actions">
            <a href={waLink('Hi, I want to check the 2027 intake deadline for my course.')} target="_blank" rel="noopener noreferrer" className="btn btn-red">Check my deadline on WhatsApp <ArrowRight /></a>
            <a href="#calendar" className="link-u">See all countries</a>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 64 }}>
        <div className="wrap section-rule">
          <SectionHead label="THIS MONTH" title="What to do now." />
          <NumCards items={nowActions} />
        </div>
      </section>

      <section className="section" id="calendar">
        <div className="wrap section-rule">
          <SectionHead label="2027 CALENDAR" title="Intakes by country." aside={`Status as of ${UPDATED}. Deadlines vary by university and course.`} />
          <div className="intake-list">
            {countries.map(c => (
              <article className="intake-country" key={c.country}>
                <header>
                  <img src={`https://flagcdn.com/w80/${c.flag}.png`} alt="" width="36" height="26" loading="lazy" />
                  <h3>{c.country}</h3>
                  <Link to={`/${c.slug}`} className="link-u">Study in {c.country === 'United States' ? 'the USA' : c.country === 'United Kingdom' ? 'the UK' : c.country}</Link>
                </header>
                <ul>
                  {c.intakes.map(i => (
                    <li key={i.name} className={`intake-row is-${i.status}`}>
                      <b>{i.name}</b>
                      <span className="intake-status">{STATUS_LABEL[i.status]}</span>
                      <p>{i.note}</p>
                    </li>
                  ))}
                </ul>
                <p className="intake-visa"><span className="mono">VISA</span>{c.visa}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap section-rule">
          <SectionHead label="EXAMPLE" title="A September 2027 plan." aside="The UK timeline most of our students follow — Canada and the USA are similar, just start a month or two earlier." />
          <Steps steps={septemberPlan} />
        </div>
      </section>

      <section className="section">
        <div className="wrap section-rule faq-layout">
          <div className="faq-intro">
            <span className="mono">FAQ</span>
            <h2 className="h3">Intake questions.</h2>
          </div>
          <FaqList faqs={intakeFaqs} />
        </div>
      </section>

      <CtaSlim label="FREE CONSULTATION" title="Not sure which intake fits you? Ask us — free.">
        <a href="/#contact" className="btn btn-dark">Book free session <ArrowRight /></a>
        <a href={waLink('Hi, which 2027 intake should I aim for?')} target="_blank" rel="noopener noreferrer" className="btn btn-white">WhatsApp us</a>
      </CtaSlim>
    </Layout>
  )
}
