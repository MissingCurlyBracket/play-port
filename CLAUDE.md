# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Play-port is a streaming service locator that helps users find where to watch movies and TV shows. It has a React SPA frontend deployed to GitHub Pages and an AWS Lambda serverless backend that proxies the TMDB (The Movie Database) API.

## Commands

| Task | Command |
|---|---|
| Dev server | `npm run dev` |
| Build | `npm run build` (runs `tsc -b && vite build`) |
| Lint | `npm run lint` |
| Format | `npm run format` |
| Check formatting | `npm run format:check` |
| Type check | `npm run typecheck` |
| Run tests | `npm run test` |
| Run tests with UI | `npm run test:ui` |
| Run single test | `npx vitest run path/to/file.test.ts` |
| Local backend | `npm run dev:api` (port 3000) |
| Preview / deploy API | `npm run cdk -- diff` / `npm run cdk -- deploy` |
| Deploy | `npm run deploy` (GitHub Pages) |

## Architecture

### Frontend (`/src`)

- **React 19 + TypeScript + Vite** with TanStack Router (file-based routing) and TanStack React Query for server state
- **Styling**: Tailwind CSS + Material-UI (MUI)
- **Atomic design** component structure: `components/atoms/` (MUI wrappers like BaseButton, BaseBox), `components/molecules/` (SearchBar, TitleItem, RegionSelect), `components/organisms/` (PreferencesDialog), `components/templates/` (page layouts)
- **Routes** in `src/routes/` — TanStack Router auto-generates `src/routeTree.gen.ts` (do not edit manually)
- **API clients** in `src/api/` — class-based with interfaces (SearchApi, TitleApi, RegionApi, ProviderApi, TrendingApi, DiscoverApi). Injected via router context, making them available to all routes
- **MSW** (`src/mocks/`) provides mock API handlers in dev mode, initialized conditionally in `main.tsx`
- **User preferences** (region, providers) stored in browser cookies; **My List** (saved titles) in `localStorage` via `src/utils/myList.ts`

### Backend (`/functions`)

- AWS Lambda functions behind an HTTP API, defined with AWS CDK in `infra/`, built with esbuild
- Deploys only to the personal AWS account pinned in `infra/app.ts` (`default` AWS profile), never `mypilli`
- `functions/handler.ts` exports all Lambda handlers (newer ones live in their own module, such as `functions/discover.ts`, and are re-exported) that proxy TMDB API v3 (detail endpoints also enrich with IMDb data from OMDb)
- Endpoints: `/search`, `/movie/{movieId}/providers`, `/tv/{seriesId}/providers`, `/regions`, `/providers`, `/trending`, `/movie/{movieId}`, `/tv/{seriesId}`, `/movie/{movieId}/recommendations`, `/tv/{seriesId}/recommendations`, `/discover/movie`, `/discover/tv`
- Adding an endpoint requires both a handler export in `functions/handler.ts` and a route in `functions/routes.ts` (plus a matching MSW mock in `src/mocks/handler.ts`)
- Runtime: Node.js 24.x, deployed to eu-central-1

### Environment Variables

- `VITE_API_BASE_URL` — backend API URL (frontend, set in `.env`)
- `TMDB_READ_ACCESS_TOKEN` — TMDB API bearer token (backend only)
- `OMDB_API_KEY` — OMDb key for IMDb enrichment (backend only, optional)

## Code Style

- oxfmt (`.oxfmtrc.json`): single quotes, semicolons, trailing commas, 2-space indent, 80 char width
- oxlint (`.oxlintrc.json`) with the TypeScript and React plugins
- Test framework: Vitest with Chai assertions in the default Node environment

## Project Documentation

- Project documentation lives in `docs/` (start at `docs/index.md`): per-part architecture (`architecture-web.md`, `architecture-backend.md`), API contracts, data models, component inventory, and dev/deployment guides. Consult these first when planning changes, and keep them in sync when architecture, endpoints, or components change.
- `docs/watchlist/` holds plans (PRD, architecture, epics) for the watchlist + availability email feature. Epic 1 (My List) is built; Epic 2 (emails) is not.
