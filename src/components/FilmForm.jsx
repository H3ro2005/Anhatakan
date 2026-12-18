import { useState } from 'react'

export default function FilmForm({ film, onSave, onClose }) {
  const isEditing = Boolean(film.id)
  const [title, setTitle] = useState(film.title || '')
  const [year, setYear] = useState(film.year || '')
  const [genres, setGenres] = useState((film.genres || []).join(', '))
  const [duration, setDuration] = useState(film.duration || '')
  const [watched, setWatched] = useState(film.watched || false)
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (!title.trim()) {
      setError('Please enter a film title.')
      return
    }
    if (!duration || Number(duration) < 1) {
      setError('Please enter a valid duration in minutes.')
      return
    }
    const genreList = genres.split(',').map((genre) => genre.trim()).filter(Boolean)
    setIsSaving(true)
    const saved = await onSave({
      ...film,
      id: film.id || (globalThis.crypto?.randomUUID ? crypto.randomUUID() : String(Date.now())),
      title: title.trim(),
      year: year ? Number(year) : null,
      genres: genreList,
      duration: Number(duration),
      watched,
      rating: film.rating || 0,
      review: film.review || '',
      poster: film.poster || '',
      color: film.color || 'poster-blue',
    })
    setIsSaving(false)
    if (!saved) setError('The film could not be saved. Please try again.')
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="film-modal" role="dialog" aria-modal="true" aria-labelledby="film-form-title">
        <div className="modal-heading">
          <div><p className="eyebrow">{isEditing ? 'UPDATE YOUR LIBRARY' : 'GROW YOUR COLLECTION'}</p><h2 id="film-form-title">{isEditing ? 'Edit film' : 'Add a film'}</h2></div>
          <button className="icon-button close-button" onClick={onClose} aria-label="Close dialog" disabled={isSaving}>×</button>
        </div>
        <form onSubmit={submit}>
          <label className="form-label" htmlFor="film-title">Film title <span>*</span></label>
          <input id="film-title" autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. In the Mood for Love" disabled={isSaving} />
          <div className="form-two-col">
            <div>
              <label className="form-label" htmlFor="film-year">Release year</label>
              <input id="film-year" type="number" min="1888" max="2100" value={year} onChange={(event) => setYear(event.target.value)} placeholder="2024" />
            </div>
            <div>
              <label className="form-label" htmlFor="film-duration">Duration <span>*</span></label>
              <div className="input-suffix"><input id="film-duration" type="number" min="1" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder="120" /><span>min</span></div>
            </div>
          </div>
          <label className="form-label" htmlFor="film-genres">Genres <span className="label-note">separate with commas</span></label>
          <input id="film-genres" value={genres} onChange={(event) => setGenres(event.target.value)} placeholder="Drama, Romance, ..." />
          <label className="modal-checkbox">
            <input type="checkbox" checked={watched} onChange={(event) => setWatched(event.target.checked)} />
            <span className="checkbox custom-checkbox">{watched ? '✓' : ''}</span>
            <span>I’ve watched this film</span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            <button type="button" className="button button-quiet" onClick={onClose} disabled={isSaving}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={isSaving}>{isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Add to library'} <span>↗</span></button>
          </div>
        </form>
      </section>
    </div>
  )
}
