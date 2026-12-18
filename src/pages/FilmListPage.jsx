import { Link } from 'react-router-dom'

export default function FilmListPage({
  films,
  search,
  setSearch,
  filter,
  setFilter,
  genreFilter,
  setGenreFilter,
  genres,
  onAdd,
}) {
  const filteredFilms = films.filter((film) => {
    const query = search.trim().toLowerCase()
    const matchesSearch =
      !query ||
      film.title.toLowerCase().includes(query) ||
      film.genres.some((genre) => genre.toLowerCase().includes(query))
    const matchesStatus =
      filter === 'All films' || (filter === 'Watched' ? film.watched : !film.watched)
    const matchesGenre = genreFilter === 'All genres' || film.genres.includes(genreFilter)
    return matchesSearch && matchesStatus && matchesGenre
  })
  const watchedCount = films.filter((film) => film.watched).length
  const watchlistCount = films.length - watchedCount

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">YOUR LITTLE CORNER OF CINEMA</p>
          <h1>Films for the <em>feeling.</em></h1>
          <p className="intro">A home for the stories you’ve watched, loved, and can’t wait to see.</p>
        </div>
        <button className="button button-primary add-button" onClick={onAdd}>
          <span className="plus">+</span> Add a film
        </button>
      </section>

      <section className="stat-strip" aria-label="Library summary">
        <div className="stat-item"><span className="stat-number">{films.length}</span><span>in your library</span></div>
        <div className="stat-divider" />
        <div className="stat-item"><span className="stat-number">{watchedCount}</span><span>watched</span></div>
        <div className="stat-divider" />
        <div className="stat-item"><span className="stat-number">{watchlistCount}</span><span>on your watchlist</span></div>
        <span className="stat-sparkle">✳</span>
      </section>

      <section className="library-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE COLLECTION</p>
            <h2>Your library <span className="count-pill">{films.length}</span></h2>
          </div>
          <label className="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title or genre..."
              aria-label="Search films by title or genre"
            />
            {search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
          </label>
        </div>

        <div className="filter-row">
          <div className="filter-tabs" role="group" aria-label="Filter by watched status">
            {['All films', 'Watched', 'Watchlist'].map((option) => (
              <button
                key={option}
                className={`filter-tab ${filter === option ? 'selected' : ''}`}
                onClick={() => setFilter(option)}
              >
                {option}
                <span>{option === 'All films' ? films.length : option === 'Watched' ? watchedCount : watchlistCount}</span>
              </button>
            ))}
          </div>
          <label className="genre-select-wrap">
            <span>Genre</span>
            <select value={genreFilter} onChange={(event) => setGenreFilter(event.target.value)} aria-label="Filter by genre">
              <option>All genres</option>
              {genres.map((genre) => <option key={genre}>{genre}</option>)}
            </select>
            <span className="select-chevron">⌄</span>
          </label>
        </div>

        {filteredFilms.length ? (
          <div className="film-grid">
            {filteredFilms.map((film, index) => <FilmCard film={film} key={film.id} index={index} />)}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">✳</span>
            <h3>No films found</h3>
            <p>Try a different search, or add a new film to your collection.</p>
            {films.length === 0 && <button className="button button-primary" onClick={onAdd}>Add your first film</button>}
          </div>
        )}
      </section>
      <footer className="footer-note"><span>✳</span> Made for the love of a good story <span>✳</span></footer>
    </>
  )
}

function FilmCard({ film, index }) {
  return (
    <article className="film-card" style={{ '--card-delay': `${index * 45}ms` }}>
      <Link to={`/films/${film.id}`} className={`poster ${film.color || 'poster-blue'}`} aria-label={`View ${film.title}`}>
        {film.poster && <img src={film.poster} alt="" loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }} />}
        <span className={`status-badge ${film.watched ? 'is-watched' : 'is-watchlist'}`}>
          <span>{film.watched ? '✓' : '◷'}</span> {film.watched ? 'Watched' : 'To watch'}
        </span>
        <span className="poster-title">{film.title}</span>
        <span className="poster-shade" />
        <span className="poster-title poster-title-front">{film.title}</span>
      </Link>
      <div className="film-card-info">
        <div className="film-title-line">
          <Link to={`/films/${film.id}`} className="film-title">{film.title}</Link>
          <span className="film-year">{film.year || '—'}</span>
        </div>
        <div className="film-meta">
          <span>{film.genres.slice(0, 2).join(' · ') || 'No genre'}</span>
          <span className="meta-dot">·</span>
          <span>{film.duration} min</span>
        </div>
        {film.watched && film.rating > 0 && <div className="card-rating" aria-label={`${film.rating} out of 5 stars`}>{'★'.repeat(film.rating)}<span>{'★'.repeat(5 - film.rating)}</span></div>}
      </div>
    </article>
  )
}
