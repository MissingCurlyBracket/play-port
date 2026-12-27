# Deployment Guide

**Date:** 2026-07-05
**Targets:** GitHub Pages (frontend SPA) + AWS Lambda via AWS CDK (backend).

## Overview

Both parts deploy from a **single GitHub Actions workflow**
(`.github/workflows/main.yml`) that runs on every push to `master` (and via
`workflow_dispatch`). The job deploys the backend, builds the SPA with
the deployed API URL, then publishes it to GitHub Pages.

```
push to master ──▶ GitHub Actions (ubuntu-latest, Node 24)
                      ├─ npm install
                      ├─ npm run typecheck
                      ├─ npx cdk deploy            (AWS + TMDB/OMDb secrets)     ──▶ AWS Lambda (eu-central-1)
                      └─ npm run deploy            (API URL from the CDK output) ──▶ GitHub Pages
```

Live site: `https://missingcurlybracket.github.io/play-port/`.

## CI/CD pipeline (`.github/workflows/main.yml`)

Steps, in order:

1. **Checkout** (`actions/checkout@v5`, using `GITHUB_TOKEN`).
2. **Setup Node** 24 (`actions/setup-node@v5`).
3. **Configure git** as `github-actions[bot]` (needed for the `gh-pages` push).
4. **Install** — `npm install`.
5. **Type check** — `npm run typecheck`.
6. **Deploy API** — `npx cdk deploy` with AWS + TMDB/OMDb secrets. Its `ApiUrl` output
   becomes `VITE_API_BASE_URL` for the next step.
7. **Build and deploy GitHub Pages** — `npm run deploy` (builds, then publishes `dist/`
   via `gh-pages`).

`permissions: contents: write` is granted so the Pages branch can be pushed.

### Required GitHub Actions secrets

| Secret | Used by | Purpose |
|---|---|---|
| `AWS_ACCESS_KEY_ID` | API deploy | AWS credentials |
| `AWS_SECRET_ACCESS_KEY` | API deploy | AWS credentials |
| `TMDB_READ_ACCESS_TOKEN` | API deploy | TMDB token → Lambda env |
| `OMDB_API_KEY` | API deploy | OMDb key → Lambda env |
| `GITHUB_TOKEN` | checkout + pages | Provided automatically by Actions |

## Frontend deployment details

- **Build:** `npm run build` = `tsc -b && vite build` → static assets in `dist/`.
- **Base path:** `vite.config.ts` sets `base: '/play-port/'` to match the Pages
  project URL. The MSW worker is disabled in production builds (dev-only gate).
- **Publish:** `gh-pages -d dist` (`npm run deploy`, with `predeploy` running the
  build). Deep links work because the SPA uses hash history.
- **Manual deploy:** `npm run deploy` from a machine with repo push rights and
  `VITE_API_BASE_URL` set.

## Backend deployment details

- **Tooling:** AWS CDK (`cdk.json`, `infra/`), esbuild bundling.
- **Provider:** AWS, runtime `nodejs24.x`, region `eu-central-1`, stack `play-port-api`.
- **Account:** pinned in `infra/app.ts`, so credentials for another account are refused.
- **Manual deploy:** `npm run cdk -- deploy` (HTTP API + 10 Lambda functions). Uses the
  `default` AWS profile and reads the TMDB/OMDb tokens from `.env`. Both tokens are
  required. Run `npm run cdk -- diff` first to preview the changes.
- **First deploy to a new account:** run `npm run cdk -- bootstrap` once.
- **Logs:** CloudWatch, kept for one month.
- **Runtime env vars:** `TMDB_READ_ACCESS_TOKEN`, `OMDB_API_KEY` (from
  `infra/app.ts`).
- **Remove a deployment:** `npm run cdk -- destroy` (tears down the stack).

## Environments

There is a single environment (production). Preview/staging environments are not
configured; changes go live on merge to `master`. The API base URL the frontend
targets comes from the `ApiUrl` output of the CDK deploy.

## Rollback

- **Frontend:** revert the offending commit on `master` (re-triggers the workflow)
  or re-run a prior successful workflow.
- **Backend:** re-deploy from a previous commit, or revert it on `master`.

## Operational notes

- The pipeline deploys backend **before** Pages, so a broken `cdk deploy`
  fails the run before the new frontend is published.
- No automated tests currently gate the deploy — consider adding `npm run test` /
  `npm run lint` as pre-deploy steps.

## Related docs

- [architecture-backend.md](./architecture-backend.md) — what gets deployed
- [development-guide.md](./development-guide.md) — running the same commands locally
