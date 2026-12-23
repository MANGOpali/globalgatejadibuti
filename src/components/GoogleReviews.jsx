import { SectionHead } from './ui'
import { MAPS_URL, REVIEW_URL } from '../data/site'
import { reviews } from '../data/home'

const Star = () => <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.8z" /></svg>
const initials = (n) => n.split(' ').map(p => p[0]).join('').slice(0, 2)

// text from the home page's "Google reviews" section in Sanity; the cards are the "Reviews" documents
export default function GoogleReviews({ label, title, allReviewsLabel, leaveReviewLabel }) {
  return (
    <section className="section" id="reviews">
      <div className="wrap section-rule">
        <SectionHead label={label} title={title}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px' }}>
            {allReviewsLabel && <a className="link-u" href={MAPS_URL} target="_blank" rel="noopener noreferrer">{allReviewsLabel}</a>}
            {leaveReviewLabel && <a className="link-u" href={REVIEW_URL} target="_blank" rel="noopener noreferrer">{leaveReviewLabel}</a>}
          </div>
        </SectionHead>
        <div className="grid grid-270">
          {reviews.map(r => (
            <figure className="review" key={r.name}>
              <div className="head">
                <span className="mono mono-red">{r.tag}</span>
                <span className="stars" role="img" aria-label="5 out of 5 stars"><Star /><Star /><Star /><Star /><Star /></span>
              </div>
              <blockquote>“{r.text}”</blockquote>
              <figcaption><span className="avatar">{initials(r.name)}</span>{r.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
