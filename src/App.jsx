import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom'
import FilmForm from './components/FilmForm.jsx'
import { createFilm as createFilmRequest, deleteFilm as deleteFilmRequest, getFilms, updateFilm as updateFilmRequest } from './data/filmApi.js'
import FilmDetailsPage from './pages/FilmDetailsPage.jsx'
import FilmListPage from './pages/FilmListPage.jsx'
import FilmReviewPage from './pages/FilmReviewPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import './App.css'

export default function App() {
  const [films, setFilms] = useState([])
  const filmsRef = useRef(films)
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All films')
  const [genreFilter, setGenreFilter] = useState('All genres')
  const [modalFilm, setModalFilm] = useState(null)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    getFilms()
      .then((loadedFilms) => {
        filmsRef.current = loadedFilms
        setFilms(loadedFilms)
        setApiError('')
      })
      .catch((error) => {
        console.error('Could not load films from the API.', error)
        setApiError(error.message)
      })
      .finally(() => setIsLoading(false))
  }, [])

  const commitFilms = (update) => {
    const nextFilms = update(filmsRef.current)
    filmsRef.current = nextFilms
    setFilms(nextFilms)
  }

  const saveFilm = async (film) => {
    try {
      const isExistingFilm = filmsRef.current.some((item) => item.id === film.id)
      const savedFilm = isExistingFilm
        ? await updateFilmRequest(film)
        : await createFilmRequest(film)
      commitFilms((current) => {
        const exists = current.some((item) => item.id === savedFilm.id)
        return exists
          ? current.map((item) => (item.id === savedFilm.id ? savedFilm : item))
          : [savedFilm, ...current]
      })
      setModalFilm(null)
      setApiError('')
      return true
    } catch (error) {
      console.error('Could not save the film through the API.', error)
      setApiError(error.message)
      return false
    }
  }

  const updateFilm = async (id, updates) => {
    const film = filmsRef.current.find((item) => item.id === id)
    if (!film) return false

    try {
      const savedFilm = await updateFilmRequest({ ...film, ...updates })
      commitFilms((current) => current.map((item) => (item.id === id ? savedFilm : item)))
      setApiError('')
      return true
    } catch (error) {
      console.error('Could not update the film through the API.', error)
      setApiError(error.message)
      return false
    }
  }

  const deleteFilm = async (id) => {
    try {
      await deleteFilmRequest(id)
      commitFilms((current) => current.filter((film) => film.id !== id))
      setApiError('')
      return true
    } catch (error) {
      console.error('Could not delete the film through the API.', error)
      setApiError(error.message)
      return false
    }
  }

  const genres = useMemo(
    () => [...new Set(films.flatMap((film) => film.genres))].sort(),
    [films],
  )

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/films" aria-label="Reel Notes home">
          <span className="brand-mark">r<span>.</span></span>
          <span>reel notes</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/films" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            My library
          </NavLink>
          <span className="nav-note">your personal film journal</span>
        </nav>
        <div className="topbar-right">
          <span className="avatar">E</span>
          <span className="profile-name">Erik’s journal</span>
        </div>
      </header>

      {apiError && (
        <div className="api-warning" role="alert">
          {apiError}
        </div>
      )}

      <main className="page-wrap">
        {isLoading ? (
          <p className="api-loading" role="status">Loading your film library…</p>
        ) : (
          <Routes>
            <Route path="/" element={<Navigate to="/films" replace />} />
            <Route
              path="/films"
              element={
                <FilmListPage
                  films={films}
                  search={search}
                  setSearch={setSearch}
                  filter={filter}
                  setFilter={setFilter}
                  genreFilter={genreFilter}
                  setGenreFilter={setGenreFilter}
                  genres={genres}
                  onAdd={() => setModalFilm({})}
                />
              }
            />
            <Route
              path="/films/:id"
              element={
                <FilmDetailsPage
                  films={films}
                  onEdit={setModalFilm}
                  onUpdate={updateFilm}
                  onDelete={deleteFilm}
                />
              }
            />
            <Route
              path="/films/:id/review"
              element={<FilmReviewPage films={films} onUpdate={updateFilm} />}
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </main>

      {modalFilm !== null && (
        <FilmForm
          film={modalFilm}
          onSave={saveFilm}
          onClose={() => setModalFilm(null)}
        />
      )}
    </div>
  )
}
