import { ArrowUpRight, Check } from './ui'
import { aiInterviewUrl, waLink, SETTINGS } from '../data/site'

// the preview mock on the right (question, waveform, scores) is illustrative and stays in code
const wave = [8, 14, 22, 12, 26, 18, 30, 16, 24, 10, 20, 28, 14, 18, 9, 22, 12, 16, 8, 12]
const bars = [['Answer quality', 84], ['Clarity', 80], ['Grammar', 78], ['Correctness', 86]]

// text from the home page's "AI interview" section in Sanity
export default function AIInterview({ label, pill, title, lead, features = [], primaryCtaLabel, secondaryCtaLabel, note }) {
  return (
    <section className="section" id="ai-interview" style={{ paddingLeft: 24, paddingRight: 24 }}>
      <div className="wrap-wide ai-box">
        <div className="ai-copy">
          <div className="ai-tag">
            <span className="ai-mark"><img src="/ai-interview-mark.png" alt="" width="36" height="36" /></span>
            {label && <span className="mono" style={{ color: 'var(--on-navy-2)' }}>{label}</span>}
            {pill && <span className="ai-pill">{pill}</span>}
          </div>
          <h2 className="h2">{title}</h2>
          {lead && <p className="lead" style={{ color: 'var(--on-navy)', maxWidth: 560 }}>{lead}</p>}
          <ul className="ai-feats">
            {features.map(f => <li key={f.title}><Check /><span><b>{f.title}</b><span>{f.desc}</span></span></li>)}
          </ul>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            {primaryCtaLabel && <a className="btn btn-red" href={aiInterviewUrl('home-section')} target="_blank" rel="noopener noreferrer">{`${primaryCtaLabel} `}<ArrowUpRight /></a>}
            {secondaryCtaLabel && <a className="btn btn-ghost" href={waLink(SETTINGS.aiLoginMessage)} target="_blank" rel="noopener noreferrer">{secondaryCtaLabel}</a>}
          </div>
          {note && <p style={{ fontSize: 13, color: 'var(--on-navy-2)' }}>{note}</p>}
        </div>

        <div className="ai-preview" aria-label="Preview of the AI interview simulator">
          <div style={{ display: 'flex', justifyContent: 'space-between' }} className="mono"><span>QUESTION 4 OF 19</span><span>PREVIEW</span></div>
          <div className="ai-progress"><div /></div>
          <div className="ai-q">Why have you chosen this university and this course?</div>
          <div className="ai-tip">Tip: name your university, course and one module you are excited about.</div>
          <div className="ai-rec">
            <span className="dot" />
            <span className="mono" style={{ color: 'var(--ink)', whiteSpace: 'nowrap' }}>0:42 / 2:00</span>
            <span className="ai-wave" aria-hidden="true">{wave.map((h, i) => <span key={i} className={i < 13 ? 'on' : ''} style={{ height: h }} />)}</span>
          </div>
          <div className="ai-report">
            <div className="ai-score"><b>82</b><span className="mono" style={{ fontSize: 10 }}>/100</span></div>
            <div className="ai-bars">
              {bars.map(([n, v]) => <div className="ai-bar" key={n}><span>{n}</span><span className="track"><i style={{ width: `${v}%` }} /></span><b>{v}</b></div>)}
            </div>
          </div>
          <div className="tags"><span className="good">Good, steady pace</span><span>Filler words: 2 per 100</span><span>Sample report</span></div>
        </div>
      </div>
    </section>
  )
}
