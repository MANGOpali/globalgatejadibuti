import { useState } from 'react'
import Layout from '../components/Layout'
import QRCode from '../components/QRCode'
import { ArrowUpRight } from '../components/ui'
import { REVIEW_URL } from '../data/site'
import { REVIEW_PATH, REVIEW_META } from '../data/reviewPage'
import { usePageMeta } from '../seo'

// Black-and-white "review us on Google" page. Print it for the front desk (prints as a clean white card),
// or send the link to students after their visa comes through.
const shareText = `Hi! Thank you for choosing Global Gate Jadibuti. If we helped you, could you leave us a quick Google review? It really helps other students find us: ${REVIEW_URL}`
const COUNTRIES = ['United Kingdom', 'Australia', 'Canada', 'USA', 'New Zealand', 'Japan', 'South Korea']
const STEPS = [
  ['Scan', 'Point your phone camera at the code, or tap the button.'],
  ['Tap “Write a review”', 'Pick your stars — honest is perfect.'],
  ['Tell your story', 'Your country, your university, and how we helped.'],
]

const Star = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
    <path d="m12 2.8 2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4-4.9-4.4 6.5-.7z" />
  </svg>
)

export default function ReviewPage() {
  usePageMeta({ path: REVIEW_PATH, ...REVIEW_META, noindex: true })
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try { await navigator.clipboard.writeText(REVIEW_URL); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ }
  }

  return (
    <Layout>
      <section className="rv">
        <div className="wrap">
          <div className="rv-top">
            <span><i className="rv-dot" />GOOGLE REVIEW</span>
            <span className="rv-stars" aria-hidden="true"><Star /><Star /><Star /><Star /><Star /></span>
            <span>GLOBAL GATE · JADIBUTI, KATHMANDU</span>
          </div>

          <div className="rv-grid">
            <div className="rv-copy">
              <h1 className="rv-title">Got your visa?<span>Tell the next student.</span></h1>
              <p className="rv-lead">One honest Google review takes a minute — and helps the next student in Kathmandu find the right guidance.</p>
              <div className="rv-actions">
                <a className="rv-btn" href={REVIEW_URL} target="_blank" rel="noopener noreferrer">Write a Google review <ArrowUpRight /></a>
                <span className="rv-hint">or scan the code</span>
              </div>
            </div>

            <figure className="rv-qr">
              <div className="rv-frame">
                <i className="c tl" /><i className="c tr" /><i className="c bl" /><i className="c br" />
                <div className="rv-card">
                  <QRCode value={REVIEW_URL} size={240} title="QR code for our Google review page" fg="#000" />
                  <span className="rv-scanline" aria-hidden="true" />
                </div>
              </div>
              <figcaption>POINT YOUR CAMERA HERE</figcaption>
            </figure>
          </div>

          <ol className="rv-steps">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <span className="rv-num">{String(i + 1).padStart(2, '0')}</span>
                <b>{title}</b>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="rv-marquee" aria-hidden="true">
          <div>{[0, 1].map(k => <span key={k}>{COUNTRIES.map(c => <em key={c}>{c}<i>✦</i></em>)}</span>)}</div>
        </div>

        <div className="wrap rv-tools">
          <span>FOR OUR TEAM</span>
          <a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">Send to a student on WhatsApp</a>
          <button type="button" onClick={copy}>{copied ? 'Link copied ✓' : 'Copy review link'}</button>
          <button type="button" onClick={() => window.print()}>Print this card</button>
        </div>
      </section>
    </Layout>
  )
}
