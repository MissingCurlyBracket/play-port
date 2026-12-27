# play-port Documentation Index

**Type:** Multi-part repository (2 parts)
**Primary Language:** TypeScript
**Architecture:** Client SPA + Serverless API proxy
**Last Updated:** 2026-07-05

## Project Overview

play-port is a streaming-service locator for movies and TV shows. A user searches
a title and play-port shows where it can be streamed in their region, on their
preferred providers, using data proxied from [TMDB](https://www.themoviedb.org/)
and enriched with IMDb metadata from [OMDb](https://www.omdbapi.com/).

The repository holds one npm package that builds two independently deployed
artifacts: a React single-page app (GitHub Pages) and a set of AWS Lambda
functions (Serverless Framework).

## Project Structure

This project consists of 2 parts:

### Frontend SPA (web)

- **Type:** web (React SPA)
- **Location:** `src/`
- **Tech Stack:** React 19, TypeScript, Vite 7, TanStack Router + Query, MUI 7, Tailwind CSS 4
- **Entry Point:** `src/main.tsx`

### Serverless API (backend)

- **Type:** backend (serverless functions)
- **Location:** `functions/`
- **Tech Stack:** AWS Lambda (Node.js 24), Serverless Framework 4, esbuild, TypeScript
- **Entry Point:** `functions/handler.ts`

## Cross-Part Integration

The SPA never calls TMDB/OMDb directly. Class-based API clients in `src/api/`
issue HTTP `GET` requests to the Lambda API (base URL from `VITE_API_BASE_URL`),
and each Lambda handler proxies the upstream provider server-side so API tokens
never reach the browser. In dev, MSW (`src/mocks/`) intercepts these calls and
serves fixtures instead of hitting the backend. See
[integration-architecture.md](./integration-architecture.md).

## Quick Reference

### Frontend SPA Quick Ref

- **Stack:** React 19 + Vite + TanStack Router (hash history) + TanStack Query + MUI + Tailwind
- **Entry:** `src/main.tsx` → `RouterProvider` with injected API clients in router context
- **Pattern:** Atomic-design components; container routes prefetch via Query; presentational pages

### Serverless API Quick Ref

- **Stack:** AWS Lambda (Node.js 24), HTTP API events, esbuild bundling
- **Entry:** `functions/handler.ts` (one exported handler per endpoint)
- **Pattern:** Stateless proxy — fetch upstream, reshape to a lean DTO, return JSON with CORS headers

## Documentation

### Core Documentation

- [Project Overview](./project-overview.md) - Executive summary and high-level architecture
- [Source Tree Analysis](./source-tree-analysis.md) - Annotated directory structure

### Part-Specific Documentation

#### Frontend SPA (web)

- [Architecture](./architecture-web.md) - Technical architecture for the SPA
- [Component Inventory](./component-inventory-web.md) - Atomic-design component catalog

#### Serverless API (backend)

- [Architecture](./architecture-backend.md) - Technical architecture for the Lambda API
- [API Contracts](./api-contracts-backend.md) - Every endpoint, params, and response shape
- [Data Models](./data-models-backend.md) - DTO shapes and upstream data sources

### Integration

- [Integration Architecture](./integration-architecture.md) - How the parts communicate

### Shared / Operational Documentation

- [Development Guide](./development-guide.md) - Local setup and development workflow (both parts)
- [Deployment Guide](./deployment-guide.md) - GitHub Pages + Serverless deploy via GitHub Actions

### Planned Features

Watchlist and availability emails (not built yet):

- [PRD](./watchlist/prd.md) and [addendum](./watchlist/prd-addendum.md)
- [Architecture](./watchlist/architecture.md)
- [Epics and stories](./watchlist/epics.md)

## Other Documentation

- [README.md](../README.md) - Human-facing project readme
- [CLAUDE.md](../CLAUDE.md) - Guidance for Claude Code in this repo

## Getting Started

### Frontend SPA Setup

**Prerequisites:** Node.js 24, npm

**Install & Run:**

```bash
npm install
npm run dev        # Vite dev server; MSW mocks the backend automatically
```

### Serverless API Setup

**Prerequisites:** Node.js 24, npm, a TMDB v3 read access token (and optional OMDb key)

**Install & Run:**

```bash
npm install
npx serverless offline   # runs the Lambda handlers locally
```

## For AI-Assisted Development

Use these docs to give AI agents the context they need to extend this codebase.

### When Planning New Features:

**UI-only features:**
→ Reference: `architecture-web.md`, `component-inventory-web.md`

**API/Backend features:**
→ Reference: `architecture-backend.md`, `api-contracts-backend.md`, `data-models-backend.md`

**Full-stack features:**
→ Reference: all architecture docs + `integration-architecture.md`

**Deployment changes:**
→ Reference: `deployment-guide.md`
