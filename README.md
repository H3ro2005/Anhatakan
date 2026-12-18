# Reel Notes

Reel Notes is a personal film journal. Its React frontend lets you manage a film library, track what you have watched, and write ratings and reviews. The frontend uses an ASP.NET Core Web API for all film data; the API currently persists that data to a JSON file on the server.

## Capabilities

- Browse a film library with poster cards, release years, genres, durations, watched status, and ratings.
- Search films by title or genre, and filter by watched status or genre.
- Add films with a title, optional release year and genres, duration, and watched status.
- Edit film details, including changing whether a film has been watched.
- Open a film's details, mark it watched or unwatched, and remove it from the library.
- Write or edit a review with a one-to-five-star rating. Saving a review also marks the film as watched.
- See library totals for all films, watched films, and films on the watchlist.
- Persist film data on the API server between application restarts.

The app starts with six sample films the first time the API runs without an existing data file.

## Technology

- **Frontend:** React, React Router, Vite, and Oxlint.
- **Backend:** ASP.NET Core minimal API targeting .NET 8.
- **Persistence:** A JSON file at `backend/ReelNotes.Api/data/films.json`; this is file-based storage, not a database.

## Requirements

- Node.js and npm.
- .NET 8 SDK.

## Run locally

Install frontend dependencies once:

```powershell
npm install
```

Open two terminals in the project root. Start the API in the first:

```powershell
npm run api
```

By default, the API listens on `http://localhost:5000`. Start the frontend in the second terminal:

```powershell
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Vite proxies requests under `/api` to the API at `http://localhost:5000`.

The API must be running for the app to load or save films. If it is unavailable, the app displays an error rather than silently switching to browser storage.

## API

All endpoints use JSON where a request body is required. Film IDs in route paths should be URL-encoded.

| Method | Route | Description | Successful response |
| --- | --- | --- | --- |
| `GET` | `/api/films` | Return the complete library. | `200 OK` with an array of films |
| `POST` | `/api/films` | Add a film. IDs must be unique. | `201 Created` with the created film |
| `PUT` | `/api/films/{id}` | Replace the film with the matching ID. The body ID must match the route ID. | `200 OK` with the updated film |
| `DELETE` | `/api/films/{id}` | Remove the film. | `204 No Content` |

The film JSON shape is:

```json
{
  "id": "past-lives",
  "title": "Past Lives",
  "year": 2023,
  "genres": ["Romance", "Drama"],
  "duration": 105,
  "watched": true,
  "rating": 5,
  "review": "A quietly devastating story.",
  "poster": "https://example.com/poster.jpg",
  "color": "poster-rose"
}
```

`year` may be `null`. The API requires a non-empty ID and title, a positive duration, a rating from 0 to 5, and non-null genres, review, poster, and color. Invalid requests return `400 Bad Request`; duplicate IDs return `409 Conflict`; missing films return `404 Not Found`.

The frontend API base defaults to `/api`. Set `VITE_API_BASE_URL` in the frontend environment to use a different API base URL. The Vite proxy is for local development; production hosting must route `/api` to the backend or configure the frontend API base URL appropriately.

## Data and backups

The API creates `backend/ReelNotes.Api/data/films.json` on first startup and seeds it with the sample library. The `data` directory is ignored by Git so personal library contents are not added to source control. Back up this file to preserve the library. Deleting it causes the sample library to be created again on the next API startup.

This project currently has one shared library and does not implement accounts or authentication. Do not expose the API publicly with private data until appropriate authentication and deployment protections are added.

## Development commands

Run the frontend production build:

```powershell
npm run build
```

Run the frontend linter:

```powershell
npm run lint
```

Build the API:

```powershell
dotnet build backend\ReelNotes.Api
```

Preview the production frontend build locally:

```powershell
npm run preview
```

## Project layout

```text
backend/
  ReelNotes.Api/
    Models/Film.cs           Film data model
    Services/FilmStore.cs    JSON-file persistence and sample data
    Program.cs               API routes and request validation
src/
  components/FilmForm.jsx    Add/edit film form
  data/filmApi.js            Frontend API requests
  pages/                     Library, details, review, and not-found screens
  App.jsx                    Routing and shared application state
vite.config.js               Frontend development server and API proxy
```
