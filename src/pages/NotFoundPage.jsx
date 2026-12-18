import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="not-found">
      <span className="empty-icon">✳</span>
      <p className="eyebrow">SCENE MISSING</p>
      <h1>We can’t find that film.</h1>
      <Link className="button button-primary" to="/films">Back to your library</Link>
    </section>
  )
}
