import { useId, useState, useSyncExternalStore } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Layout from '../components/Layout'
import { ArrowRight, Crumbs, CtaSlim, FaqList } from '../components/ui'
import { waLink } from '../data/site'
import { CALC as P, CALC_PATH, CALC_META, calculatorLd, estimate } from '../data/calculator'
import { usePageMeta } from '../seo'
import { countryLabel } from '../structuredData'

const fmt = (v) => Math.round(v).toLocaleString('en-US')
// rupees in lakhs, as written in Nepal: 46,13,400
const npr = (v) => Math.round(v).toLocaleString('en-IN')
const num = (s) => {
  const v = parseFloat(String(s).replace(/,/g, ''))
  return Number.isFinite(v) && v >= 0 ? v : 0
}
// false while pre-rendering and during hydration, true afterwards (so the first browser render matches the HTML)
const noop = () => () => {}
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false)
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return 'official website' } }

function MoneyField({ label, hint, symbol, value, onChange }) {
  const id = useId()
  return (
    <label className="field" htmlFor={id}>
      {label}
      <span className="calc-money">
        {symbol && <span aria-hidden="true">{symbol}</span>}
        <input id={id} type="text" inputMode="decimal" autoComplete="off" placeholder="0" value={value} onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ''))} />
      </span>
      {hint && <small>{hint}</small>}
    </label>
  )
}

function Lines({ title, lines, total, country, rate }) {
  return (
    <div className="calc-block">
      <h3>{title}</h3>
      <ul>
        {lines.map((l) => (
          <li key={l.label}><span>{l.label}</span><b>{country.symbol}{fmt(l.amount)}</b></li>
        ))}
      </ul>
      <p className="calc-subtotal"><span>Total</span><b>{country.symbol}{fmt(total)} <small>{country.currency}</small></b></p>
      {rate > 0 && <p className="calc-npr">≈ NPR {npr(total * rate)}</p>}
    </div>
  )
}

export default function CostCalculatorPage() {
  usePageMeta({ path: CALC_PATH, ...CALC_META, ld: calculatorLd() })
  const { search } = useLocation()
  const hydrated = useHydrated()
  const [picked, setPicked] = useState(null)
  const [form, setForm] = useState({ optionIndex: 0, tuition: '', paid: '', living: '', travel: '', years: 1, rate: '' })
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))

  // ?country=au opens that country (links from the country pages) until the student picks another
  const fromUrl = hydrated ? new URLSearchParams(search).get('country') : null
  const country = P.countries.find((c) => c.flag === (picked || fromUrl)) || P.countries[0]
  const r = estimate(country, { ...form, tuition: num(form.tuition), paid: num(form.paid), living: num(form.living), travel: num(form.travel) })
  const rate = num(form.rate)
  const pick = (c) => { setPicked(c.flag); setForm((f) => ({ ...f, optionIndex: 0, living: '', travel: '', rate: '' })) }
  const waMessage = `Hi, I used the cost calculator for ${country.country}. My estimate is ${country.symbol}${fmt(r.total)} ${country.currency}${num(form.tuition) ? '' : ' (before tuition)'}. Can you check my plan?`

  return (
    <Layout>
      <section className="wrap page-hero">
        <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Cost calculator' }]} />
        <div className="page-hero-copy" style={{ maxWidth: 820 }}>
          <span className="chip-red">Figures checked {P.updated}</span>
          <h1 className="h1">{P.heroTitle}</h1>
          {P.heroLead && <p className="lead">{P.heroLead}</p>}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 48 }} id="calculator">
        <div className="wrap calc">
          <div className="calc-form form-card">
            <fieldset className="calc-countries">
              <legend className="mono">1 · CHOOSE A COUNTRY</legend>
              {P.countries.map((c) => (
                <button key={c.flag} type="button" className={`calc-country${c.flag === country.flag ? ' is-on' : ''}`} aria-pressed={c.flag === country.flag} onClick={() => pick(c)}>
                  <img src={`https://flagcdn.com/w40/${c.flag}.png`} alt="" width="22" height="16" loading="lazy" />
                  {c.country}
                </button>
              ))}
            </fieldset>

            <div className="calc-fields">
              <span className="mono">2 · YOUR NUMBERS ({country.currency})</span>
              {country.livingOptions.length > 1 && (
                <label className="field">
                  Where will you study?
                  <select value={form.optionIndex} onChange={(e) => set('optionIndex')(Number(e.target.value))}>
                    {country.livingOptions.map((o, i) => <option key={o.label} value={i}>{o.label}</option>)}
                  </select>
                </label>
              )}
              <div className="form-row">
                <MoneyField label="First-year tuition fee" hint="From your offer letter." symbol={country.symbol} value={form.tuition} onChange={set('tuition')} />
                <MoneyField label="Already paid (deposit)" hint="Leave empty if nothing yet." symbol={country.symbol} value={form.paid} onChange={set('paid')} />
              </div>
              {(country.livingFromSchool || country.askTravel) && (
                <div className="form-row">
                  {country.livingFromSchool && <MoneyField label="Living costs on your I-20" hint="Your university sets this amount." symbol={country.symbol} value={form.living} onChange={set('living')} />}
                  {country.askTravel && <MoneyField label="Flights (estimate)" hint="Return travel, your best guess." symbol={country.symbol} value={form.travel} onChange={set('travel')} />}
                </div>
              )}
              <div className="form-row">
                {country.healthPerYear > 0 && (
                  <label className="field">
                    Course length
                    <select value={form.years} onChange={(e) => set('years')(Number(e.target.value))}>
                      {[1, 2, 3, 4].map((y) => <option key={y} value={y}>{y} {y === 1 ? 'year' : 'years'}</option>)}
                    </select>
                  </label>
                )}
                <MoneyField label={`Exchange rate: 1 ${country.currency} = ? NPR`} hint="Optional. Use today's rate from your bank." value={form.rate} onChange={set('rate')} />
              </div>
            </div>
          </div>

          <div className="calc-result" aria-live="polite">
            <span className="mono">3 · YOUR ESTIMATE · {country.country.toUpperCase()}</span>
            <Lines title="Money to show for your visa" lines={r.funds} total={r.fundsTotal} country={country} rate={rate} />
            <Lines title="Fees you pay when you apply" lines={r.fees} total={r.feesTotal} country={country} rate={rate} />
            <div className="calc-total">
              <span>Total to plan for</span>
              <b>{country.symbol}{fmt(r.total)} <small>{country.currency}</small></b>
              {rate > 0 && <span className="calc-npr">≈ NPR {npr(r.total * rate)}</span>}
            </div>
            {country.rules.length > 0 && (
              <ul className="calc-rules">
                {country.rules.map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
            <p className="calc-source">
              Official figures: <a href={country.sourceUrl} target="_blank" rel="noopener noreferrer" className="link-u">{hostOf(country.sourceUrl)}</a>
              {country.slug && <> · <Link to={`/${country.slug}`} className="link-u">Study in {countryLabel(country.country)}</Link></>}
            </p>
            <div className="hero-actions">
              <a href={waLink(waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-red">Check my plan on WhatsApp <ArrowRight /></a>
            </div>
            {P.disclaimer && <p className="calc-small">{P.disclaimer}</p>}
          </div>
        </div>
      </section>

      {P.faqs.length > 0 && (
        <section className="section">
          <div className="wrap section-rule faq-layout">
            <div className="faq-intro">
              <span className="mono">FAQ</span>
              <h2 className="h3">Money questions.</h2>
            </div>
            <FaqList faqs={P.faqs} />
          </div>
        </section>
      )}

      <CtaSlim label="FREE CONSULTATION" title="Want us to check your budget and bank papers? It's free.">
        <a href="/#contact" className="btn btn-dark">Book free session <ArrowRight /></a>
        <a href={waLink('Hi, can you help me plan my study abroad budget?')} target="_blank" rel="noopener noreferrer" className="btn btn-white">WhatsApp us</a>
      </CtaSlim>
    </Layout>
  )
}
