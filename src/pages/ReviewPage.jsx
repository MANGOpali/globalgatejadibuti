import { useState } from 'react'
import Layout from '../components/Layout'
import QRCode from '../components/QRCode'
import { ArrowUpRight, Crumbs } from '../components/ui'
import { REVIEW_URL } from '../data/site'
import { REVIEW_PATH, REVIEW_META } from '../data/reviewPage'
import { usePageMeta } from '../seo'

// Print this page for the front desk, or send the link to students after their visa comes through.
const shareText = `Hi! Thank you for choosing Global Gate Jadibuti. If we helped you, could you leave us a quick Google review? It really helps other students find us: ${REVIEW_URL}`

export default function ReviewPage() {
  usePageMeta({ path: REVIEW_PATH, ...REVIEW_META, noindex: true })
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try { await navigator.clipboard.writeText(REVIEW_URL); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* clipboard blocked */ }
  }

  return (
    <Layout>
      <section className="wrap page-hero">
        <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Review us' }]} />
        <div className="review-card">
          <div className="review-card-copy">
            <span className="mono mono-red">THANK YOU</span>
            <h1 className="h1">Got your visa? Tell the next student.</h1>
            <p className="lead">A Google review takes one minute and helps other students in Kathmandu find honest guidance.</p>
            <ol className="review-steps">
              <li><b>1</b><span>Scan the code with your phone camera, or tap the button.</span></li>
              <li><b>2</b><span>Tap <em>Write a review</em> and choose your stars.</span></li>
              <li><b>3</b><span>Add a line about your country, your university and how we helped.</span></li>
            </ol>
            <a className="btn btn-red no-print" href={REVIEW_URL} target="_blank" rel="noopener noreferrer">
              Write a Google review <ArrowUpRight />
            </a>
          </div>
          <div className="review-card-qr">
            <QRCode value={REVIEW_URL} size={260} title="QR code for our Google review page" />
            <span className="mono">SCAN TO REVIEW · GLOBAL GATE JADIBUTI</span>
          </div>
        </div>

        <div className="review-tools no-print">
          <span className="mono">FOR OUR TEAM</span>
          <a className="btn btn-line" href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">Send to a student on WhatsApp</a>
          <button type="button" className="btn btn-line" onClick={copy}>{copied ? 'Link copied ✓' : 'Copy review link'}</button>
          <button type="button" className="btn btn-line" onClick={() => window.print()}>Print this card</button>
        </div>
      </section>
    </Layout>
  )
}
