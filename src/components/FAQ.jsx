import { FaqList } from './ui'

// text from the home page's "FAQ" section in Sanity (index.html's FAQ structured data is built from the same list)
export default function FAQ({ label, title, intro, faqs = [] }) {
  return (
    <section className="section" id="faq">
      <div className="wrap section-rule faq-layout">
        <div className="faq-intro">
          {label && <span className="mono">{label}</span>}
          <h2 className="h3">{title}</h2>
          {intro && <p className="serif muted">{intro}</p>}
        </div>
        <FaqList faqs={faqs} />
      </div>
    </section>
  )
}
