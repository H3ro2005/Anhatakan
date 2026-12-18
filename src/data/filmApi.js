const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Could not reach the film API. Start the .NET backend and try again.')
  }

  if (!response.ok) {
    const details = await response.text()
    throw new Error(details || `The film API returned ${response.status}.`)
  }

  return response.status === 204 ? null : response.json()
}

export function getFilms() {
  return request('/films')
}

export function createFilm(film) {
  return request('/films', { method: 'POST', body: JSON.stringify(film) })
}

export function updateFilm(film) {
  return request(`/films/${encodeURIComponent(film.id)}`, {
    method: 'PUT',
    body: JSON.stringify(film),
  })
}

export function deleteFilm(id) {
  return request(`/films/${encodeURIComponent(id)}`, { method: 'DELETE' })
}
