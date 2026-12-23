// text from the home page's "Why trust us" section in Sanity; a highlighted credential gets the pink number
export default function Awards({ label, title, credentials = [] }) {
  return (
    <section className="section">
      <div className="wrap">
        <div className="trust">
          {label && <span className="mono" style={{ color: 'var(--on-navy-2)', display: 'block', marginBottom: 10 }}>{label}</span>}
          <h2 className="h3" style={{ marginBottom: 36, maxWidth: 620 }}>{title}</h2>
          <div className="trust-grid">
            {credentials.map(c => (
              <div key={c.title}>
                <b style={c.highlight ? { color: '#FF8A94' } : undefined}>{c.big}</b>
                <strong>{c.title}</strong>
                <p>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
