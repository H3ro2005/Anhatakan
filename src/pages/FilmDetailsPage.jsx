import { Link, useNavigate, useParams } from 'react-router-dom'
import NotFoundPage from './NotFoundPage.jsx'

export default function FilmDetailsPage({ films, onEdit, onUpdate, onDelete }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const film = films.find((item) => item.id === id)

  if (!film) return <NotFoundPage />

  const confirmDelete = async () => {
    if (window.confirm(`Remove "${film.title}" from your library?`)) {
      if (await onDelete(film.id)) navigate('/films')
    }
  }

  return (
    <section className="detail-page">
      <Link to="/films" className="back-link">← <span>Back to your library</span></Link>
      <div className="detail-layout">
        <div className={`detail-poster ${film.color || 'poster-blue'}`}>
          {film.poster && <img src={film.poster} alt="" onError={(event) => { event.currentTarget.style.display = 'none' }} />}
          <span className="poster-shade" />
          <span className="detail-poster-title">{film.title}</span>
        </div>
        <div className="detail-content">
          <p className="eyebrow">FILM DETAILS</p>
          <div className="detail-title-row">
            <h1>{film.title}</h1>
            <button className="icon-button" onClick={() => onEdit(film)} aria-label="Edit film">✎</button>
          </div>
          <div className="detail-subtitle">{film.year && <span>{film.year}</span>}<span>{film.duration} min</span></div>
          <div className="genre-pills">{film.genres.map((genre) => <span className="genre-pill" key={genre}>{genre}</span>)}</div>
          <button
            className={`watched-toggle ${film.watched ? 'checked' : ''}`}
            onClick={() => onUpdate(film.id, { watched: !film.watched })}
          >
            <span className="checkbox">{film.watched ? '✓' : ''}</span>
            {film.watched ? 'I’ve watched this film' : 'Mark as watched'}
          </button>
          <div className="detail-divider" />
          <div className="review-preview-heading">
            <div><p className="eyebrow">YOUR REVIEW</p><h2>A note to remember</h2></div>
            {film.rating > 0 && <span className="review-stars">{'★'.repeat(film.rating)}<span>{'★'.repeat(5 - film.rating)}</span></span>}
          </div>
          <p className={`review-copy ${film.review ? '' : 'review-empty'}`}>
            {film.review || 'No review yet. Add a few thoughts about what this film meant to you.'}
          </p>
          <Link to={`/films/${film.id}/review`} className="button button-outline review-cta">
            {film.review ? 'Edit your review' : 'Write a review'} <span>↗</span>
          </Link>
          <button className="text-button delete-button" onClick={confirmDelete}>Remove from library</button>
        </div>
      </div>
    </section>
  )
}
