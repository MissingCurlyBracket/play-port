# Play Port

A streaming-service locator for movies and TV shows. Search a title and play-port
tells you where you can watch it in your region, using data
from [TMDB](https://www.themoviedb.org/).

Live: https://missingcurlybracket.github.io/play-port/

## Features

- Search the TMDB catalogue for movies and TV shows
- See per-title subscription streaming providers (flatrate only, not rent or buy)
- Filter results by region
- Remember the user's region and preferred providers in browser cookies
- "What should I watch tonight?" picker (`/tonight`): three titles at a time on
  your subscriptions, filtered by genre, TMDB rating and length
- "More like this" on title pages, with titles on your services first
- My List (`/mylist`): save titles on this device and see which are on your services

## Architecture

### Frontend (`src/`)

- React 19 + TypeScript + Vite
- [TanStack Router](https://tanstack.com/router) for file-based routing (
  `src/routes/`; `routeTree.gen.ts` is auto-generated — do not edit)
- [TanStack Query](https://tanstack.com/query) for server state
- Material UI + Tailwind CSS for styling
- Atomic component layout under `src/components/`: `atoms/`, `molecules/`,
  `organisms/`, `templates/`
- Class-based API clients in `src/api/` (`SearchApi`, `TitleApi`, `RegionApi`,
  `ProviderApi`, `TrendingApi`, `DiscoverApi`) injected through router context
- [MSW](https://mswjs.io/) handlers in `src/mocks/` mock the backend in dev mode
  (the `/search` and provider endpoints add a 2 s delay so skeleton loaders are
  visible while developing)
- [boneyard-js](https://www.npmjs.com/package/boneyard-js) skeleton loaders
  for `TitleItem` and `SourceItem`. Bone shapes live in `src/bones/` and are
  captured from `src/routes/dev/bones.tsx` via the CLI

### Backend (`functions/`)

- AWS Lambda functions behind an HTTP API, defined with AWS CDK in `infra/`
  and bundled with esbuild. Routes live in `functions/routes.ts`
- `functions/handler.ts` exports every handler (`discover.ts` and
  `recommendations.ts` hold the newer ones) — all of them proxy TMDB API v3
  (title-detail endpoints also enrich with IMDb data from OMDb)
- Endpoints: `/search`, `/movie/{movieId}/providers`, `/tv/{seriesId}/providers`,
  `/regions`, `/providers`, `/trending`, `/movie/{movieId}`, `/tv/{seriesId}`,
  `/movie/{movieId}/recommendations`, `/tv/{seriesId}/recommendations`,
  `/discover/movie`, `/discover/tv`
- Node.js 24.x, deployed to `eu-central-1`

## Getting started

```bash
npm install
npm run dev
```

For the backend locally (reads the tokens from `.env`, serves on port 3000):

```bash
npm run dev:api
```

### Environment variables

| Variable                 | Scope             | Purpose                                       |
|--------------------------|-------------------|-----------------------------------------------|
| `VITE_API_BASE_URL`      | frontend (`.env`) | Backend API URL the SPA calls                 |
| `TMDB_READ_ACCESS_TOKEN` | backend           | TMDB v3 bearer token                          |
| `OMDB_API_KEY`           | backend           | OMDB API key for IMDb rating, genre, director, and cast (optional) |

## Scripts

| Task             | Command                               |
|------------------|---------------------------------------|
| Dev server       | `npm run dev`                         |
| Build            | `npm run build`                       |
| Lint             | `npm run lint`                        |
| Format           | `npm run format`                      |
| Check formatting | `npm run format:check`                |
| Type check       | `npm run typecheck`                   |
| Run tests        | `npm run test`                        |
| Tests with UI    | `npm run test:ui`                     |
| Single test file | `npx vitest run path/to/file.test.ts` |
| Local backend    | `npm run dev:api`                     |
| Preview API diff | `npm run cdk -- diff`                 |
| Deploy API       | `npm run cdk -- deploy`               |
| Capture bones    | `npm run capture-bones`               |
| Deploy frontend  | `npm run deploy`                      |

## Project layout

```
src/          React SPA (routes, components, api clients, mocks)
functions/    AWS Lambda handlers (TMDB proxy)
public/       Static assets + MSW service worker
infra/        AWS CDK stack for the backend
```

## Deployment

Every push to `master` deploys both parts through GitHub Actions
(`.github/workflows/main.yml`). To deploy manually:

- **Frontend** → GitHub Pages via `npm run deploy` (publishes `dist/` with
  `gh-pages`).
- **Backend** → `npm run cdk -- deploy` to AWS (`eu-central-1`), using the `default`
  AWS profile. The stack is pinned to one AWS account, so other accounts are refused.

## Code style

[oxfmt](https://oxc.rs/docs/guide/usage/formatter) formats the code (single quotes,
semicolons, trailing commas, 2-space indent, 80-char width) and
[oxlint](https://oxc.rs/docs/guide/usage/linter) lints it with the TypeScript and React
plugins. Config lives in `.oxfmtrc.json` and `.oxlintrc.json`.
Tests run on Vitest with Chai assertions in Vitest's default Node environment.

## Documentation

Project documentation lives in [`docs/`](./docs/index.md): per-part architecture,
the API contract, data models, the component inventory, and dev/deployment guides.
My List is built; plans for its availability emails, not built yet, are in [`docs/watchlist/`](./docs/watchlist/prd.md).
