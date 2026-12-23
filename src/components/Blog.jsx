import { Link } from 'react-router-dom'
import { blogPosts } from '../data/blogPosts'
import { sortedPosts } from '../data/posts'
import PostCard from './PostCard'
import { SectionHead } from './ui'

// text from the home page's "Latest guides" section in Sanity; shows the newest `count` posts
export default function Blog({ label, title, count = 3 }) {
  return (
    <section className="section" id="blog">
      <div className="wrap section-rule">
        <SectionHead label={label} title={title}>
          <Link to="/blog" className="link-u">All {blogPosts.length} articles</Link>
        </SectionHead>
        <div className="grid grid-300">
          {sortedPosts.slice(0, count).map(p => <PostCard key={p.slug} post={p} />)}
        </div>
      </div>
    </section>
  )
}
