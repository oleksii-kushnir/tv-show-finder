# TV Show Finder

A catalog of TV shows built on the [TVmaze API](https://www.tvmaze.com/api).
The UI is in Ukrainian.

Live demo: https://oleksii-kushnir.github.io/tv-show-finder/

## Features

- **Catalog.** The start page shows the first 20 shows from TVmaze as cards with a poster, a title, and the premiere year.
- **Search.** Search shows by name. The match ignores case, diacritics, and extra spaces (for example, `pokemon` finds `Pokémon`).
- **Show details.** Click a card to open a modal with genres, status, years on air, channel, country, language, episode runtime, rating, schedule, official site, summary, and cast.
- **Light and dark theme.** The first theme follows the system setting. The toggle saves your choice in `localStorage`.
- **Loading and error states.** The page shows a spinner while data loads and a message if a request fails.

## Tech stack

- [Vite](https://vite.dev) + [React](https://react.dev) + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- [Oxlint](https://oxc.rs) for linting
- GitHub Actions + GitHub Pages for deployment

## Getting started

Requirements: Node.js 24 (the version CI uses) and npm.

```sh
npm install
npm run dev
```

Vite prints the local URL. The app is served under `/tv-show-finder/`, because the build targets GitHub Pages.

## Scripts

| Command           | What it does                                |
| ----------------- | ------------------------------------------- |
| `npm run dev`     | Start the dev server with hot reload.       |
| `npm run build`   | Type-check and build to `dist/`.            |
| `npm run preview` | Serve the production build locally.         |
| `npm run lint`    | Run Oxlint.                                 |

The project has no automated tests.

## Project structure

```text
src/
  api/tvmaze.ts             TVmaze API client: catalog, search, show details with cast
  components/ShowCard.tsx   Show card in the grid
  components/ShowModal.tsx  Show details modal
  components/ThemeToggle.tsx  Light/dark theme button
  App.tsx                   Page layout, search form, loading and error states
  main.tsx                  Entry point
index.html                  Applies the saved theme before React loads
```

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`.
The workflow builds the app and deploys `dist/` to GitHub Pages.
You can also start it by hand from the Actions tab.

## Data

Show data comes from [TVmaze](https://www.tvmaze.com) under the [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/) license.
The page footer links to TVmaze as the license requires.

## Development notes

`NOTES.md` has the prompt, plan, code review, and browser check for each feature.
