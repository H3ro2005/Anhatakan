import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import NotFoundPage from './NotFoundPage.jsx'

export default function FilmReviewPage({ films, onUpdate }) {
  const { id } = useParams()
  const film = films.find((item) => item.id === id)

  if (!film) return <NotFoundPage />

  return <FilmReviewForm key={film.id} film={film} onUpdate={onUpdate} />
}

function FilmReviewForm({ film, onUpdate }) {
  const navigate = useNavigate()
  const [rating, setRating] = useState(film.rating || 0)
  const [review, setReview] = useState(film.review || '')
  const [isSaving, setIsSaving] = useState(false)

  const saveReview = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    if (await onUpdate(film.id, { rating, review: review.trim(), watched: true })) {
      navigate(`/films/${film.id}`)
    }
    setIsSaving(false)
  }

  return (
    <section className="review-page">
      <Link to={`/films/${film.id}`} className="back-link">← <span>Back to film details</span></Link>
      <div className="review-form-wrap">
        <p className="eyebrow">YOUR PERSONAL REVIEW</p>
        <h1>What did it <em>leave you with?</em></h1>
        <p className="review-film-name">{film.title}{film.year ? ` · ${film.year}` : ''}</p>
        <form onSubmit={saveReview}>
          <fieldset className="rating-field">
            <legend>Your rating</legend>
            <div className="star-picker" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={star <= rating ? 'star active' : 'star'}
                  onClick={() => setRating(star)}
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star} star${star > 1 ? 's' : ''}`}
                >★</button>
              ))}
              <span className="rating-hint">{rating ? `${rating} out of 5` : 'Tap a star to rate'}</span>
            </div>
          </fieldset>
          <label className="review-label" htmlFor="review-text">Your thoughts</label>
          <textarea
            id="review-text"
            value={review}
            onChange={(event) => setReview(event.target.value)}
            placeholder="A scene you keep thinking about, a line that stayed with you, or just how it made you feel..."
            rows="7"
            disabled={isSaving}
          />
          <div className="review-form-footer">
            <span>{review.length} characters</span>
            <button className="button button-primary" type="submit" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save review'} <span>↗</span></button>
          </div>
        </form>
      </div>
    </section>
  )
}
