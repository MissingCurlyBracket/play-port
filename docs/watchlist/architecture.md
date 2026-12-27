---
name: play-port
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'Two-tier proxy SPA + stateless function-per-endpoint backend, extended with an event-driven notification pillar'
scope: 'Whole play-port system (React SPA + AWS Lambda backend): existing invariants ratified, plus the Watchlist & Availability Notifications pillars — persistence, scheduled job, email, write endpoints.'
status: final
created: 2026-07-09
updated: 2026-07-09
binds: [FR1, FR2, FR3, FR4, FR5, FR6, FR7, FR8, FR9, FR10, FR11, FR12, FR13, FR14, FR15]
sources:
  - 'file:docs/watchlist/prd.md'
  - 'file:docs/watchlist/prd-addendum.md'
  - 'brownfield code sweep: src/, functions/, serverless.yml, package.json'
companions: []
---

# Architecture Spine — play-port

## Design Paradigm

**Two-tier proxy SPA.** A React SPA (`src/`) is a pure client that talks only to a first-party AWS Lambda API (`functions/`); each Lambda is a stateless function-per-endpoint proxy/transformer over TMDB v3 (+ OMDb enrichment). The Watchlist & Notifications feature adds a third, **event-driven** slice on the same backend: write endpoints + a DynamoDB store + a scheduled job that emails users via SES — without changing the two-tier shape.

Layer → directory map:

| Layer | Lives in | Role |
| --- | --- | --- |
| Routes (composition root) | `src/routes/` | Bind injected clients → pages; prefetch in `loader`s |
| Pages | `src/pages/` | Orchestrate; receive data + client functions as props |
| Organisms / Templates | `src/components/{organisms,templates}/` | Composition + slot layout |
| Molecules / Atoms | `src/components/{molecules,atoms}/` | Presentational; `Base*` MUI wrappers |
| API clients | `src/api/*.ts` | Sole egress to the Lambda API |
| Handlers | `functions/handler.ts` | One exported async handler per route |
| Infra | `serverless.yml` | Functions, table, schedule, IAM, env |

## Invariants & Rules

Dependency direction — dependencies flow only along the arrows; nothing points back up:

```mermaid
flowchart TD
  subgraph SPA["SPA (src/)"]
    routes["routes/"]
    pages["pages/"]
    organisms["organisms/"]
    templates["templates/"]
    molecules["molecules/"]
    atoms["atoms/ (Base* MUI)"]
    clients["api/* clients"]
    routes --> pages
    routes --> clients
    pages --> organisms
    pages --> templates
    organisms --> molecules
    templates --> molecules
    molecules --> atoms
  end
  clients -->|HTTPS JSON| api["Lambda API (functions/handler.ts)"]
  api --> tmdb["TMDB v3 / OMDb"]
  api --> ddb[("DynamoDB notifications")]
  job["Weekly job Lambda"] --> ddb
  job --> tmdb
  job --> ses["AWS SES"]
```

### AD-1 — Proxy boundary `[ADOPTED]`
- **Binds:** all
- **Prevents:** TMDB/OMDb calls or data-shaping logic leaking into the SPA
- **Rule:** The SPA makes network calls only to the first-party Lambda API through a `src/api/*` client; only Lambda handlers call TMDB/OMDb, and they return client-ready shapes (absolute image URLs, resolved title fallbacks) — never raw upstream payloads.

### AD-2 — Additive rule, extended to writes `[ADOPTED]`
- **Binds:** every endpoint
- **Prevents:** mock/handler/client drift; a route existing on one side of the boundary but not the other
- **Rule:** Adding or changing an endpoint requires four coordinated edits in the same change — a handler export in `functions/handler.ts`, a function block in `serverless.yml`, an MSW handler in `src/mocks/handler.ts`, and a method on the matching `src/api/*` client.

### AD-3 — Server-state split `[ADOPTED]`
- **Binds:** frontend data access
- **Prevents:** ad-hoc fetching, uncached duplicate requests, inconsistent loading UX
- **Rule:** Data needed at page load is fetched through React Query with a stable key and prefetched in the route `loader`; interactive/one-shot reads go through injected client functions into local component state; **all writes go through React Query `useMutation`**. Components never call `fetch` directly.

### AD-4 — Error conventions `[ADOPTED]`
- **Binds:** all handlers and pages
- **Prevents:** inconsistent status codes / error shapes; raw errors surfacing to users
- **Rule:** Handlers wrap work in try/catch and return HTTP `400` with an `error` body on a missing required param, pass through the upstream status (JSON `error` body) on a non-OK upstream response, and `500` with `error: 'Internal server error'` on any throw — always with the shared CORS `headers`. Clients throw `Error` on `!response.ok`; pages catch into local error state and render via `BaseAlert`.

### AD-5 — Deploy / Infrastructure-as-code `[ADOPTED]`
- **Binds:** all infrastructure and deploys
- **Prevents:** click-ops infra, environment drift, out-of-band resources or secrets
- **Rule:** All backend infrastructure (functions, the DynamoDB table, the EventBridge schedule, IAM, SES env references) is declared in `serverless.yml`; the single GitHub Actions pipeline on push to `master` runs `serverless deploy` (eu-central-1) then `gh-pages`; every secret is supplied from GitHub Actions secrets into the serverless env or Vite build — never committed.

### AD-6 — Hand-duplicated cross-boundary types `[ADOPTED]`
- **Binds:** the SPA ↔ Lambda contract (reads and writes)
- **Prevents:** introducing a shared coupling package; a silently mismatched request/response shape
- **Rule:** Request/response DTOs are declared independently in backend `functions/handler.ts`, the frontend `src/api/*` client, and the MSW mock — a structural contract, no shared module. The guard against drift is **procedural, not structural**: the AD-2 co-edit rule plus the MSW mock, which must stay the executable copy of the real handler's shape (the frontend exercises it in dev). Write bodies follow the same rule.

### AD-7 — Persistence scope
- **Binds:** FR10; all server persistence
- **Prevents:** a second datastore; the server persisting anything beyond notification entries; unbounded stored PII
- **Rule:** The only server-side store is a single DynamoDB table of notification entries — partition key `email`, sort key `"<media_type>#<id>"` (e.g. `movie#603`), attributes exactly `name`, `region` (string), `providers` (list of numeric TMDB provider IDs), `savedAt`, `status` (`pending|notified`). Creating an entry (`POST /notifications`) is an idempotent **create-if-absent** write that never resets an existing `notified` entry back to `pending` — a title, once notified, is not re-notified. No other server datastore is introduced and no field beyond these is persisted (privacy NFR).

### AD-8 — Data-ownership split
- **Binds:** FR4, FR7
- **Prevents:** cross-device My List expectations; code syncing client and server state; the server becoming the My List source of truth
- **Rule:** My List is client-owned in `localStorage` (per-device); the user's `email` is a client cookie; notification entries are server-owned in DynamoDB keyed by email. A server entry exists **only** for an unavailable title saved **with** an email (FR6); available-title saves and declined-email saves are My List–only, with no server entry (FR8/FR9). The stores are written together on the saving device but never reconciled — the SPA never *reads* an entry list from the server (it only creates/deletes entries), and the server never returns a user's list. My List "Available vs Waiting" status is computed client-side via AD-9, not from stored entries.

### AD-9 — Availability recheck reuse
- **Binds:** FR11, FR15; My List status
- **Prevents:** divergent availability logic; rent/buy inclusion; drift between what the app shows and what the job checks
- **Rule:** Every availability determination reuses one shared **flatrate-only** predicate — the `results[region].flatrate` provider-match already in `getMovieProviders`/`getTvProviders` (`functions/handler.ts`), factored into a single helper the endpoints and the weekly job both call. It must **not** reuse the existing `isTitleAvailable` helper, which also counts `rent`/`buy` (`functions/handler.ts:799`) and would fire notifications for rent/buy availability, violating FR15. The weekly job evaluates against the region + providers **snapshotted on the entry at save time** (FR10), not live preferences. (Snapshot-vs-live for My List display is Deferred.)

### AD-10 — Scheduled recheck job
- **Binds:** FR11, FR12
- **Prevents:** duplicate notifications; per-entry cron sprawl; coupling to real-time
- **Rule:** A single EventBridge schedule (~weekly) invokes one job Lambda that Scans `status=pending` entries, deduplicates TMDB availability lookups by title, sends exactly one SES email per entry that has become available, then flips that entry to `status=notified` via a **conditional update guarded on `status=pending`** (so a concurrent remove/unsubscribe cannot be resurrected as a stale `notified` ghost). The job is idempotent (a re-run notifies nothing twice), best-effort (a missed run only delays; it never loses an entry), and observable via CloudWatch Logs (SES bounce/complaint handling is Deferred).

### AD-11 — Email delivery via SES
- **Binds:** FR12; deliverability NFR
- **Prevents:** unverified sender / poor deliverability; channels beyond email
- **Rule:** Notification email is sent only via AWS SES from a verified sender domain configured with SPF/DKIM/DMARC. Each email names the title and the provider(s) it is now on, links to the title page, and carries one-click **remove** and **unsubscribe-all** links (AD-13, tokens per AD-15). Leaving the SES sandbox — which sends only to pre-verified addresses — via a one-time production-access request is a deployment prerequisite before real users can be emailed. No SMS/push channel in v1.

### AD-12 — Write auth model
- **Binds:** FR6, FR13, FR14; all write endpoints
- **Prevents:** enumerable-ID abuse over stored PII; unbounded write abuse; unsafe GET mutations
- **Rule:** Write endpoints are **unauthenticated** (email is the identity; no login) and **rate-limited** via API Gateway throttling. All mutations are `POST`, never `GET`. Endpoints: `POST /notifications` (create), `POST /notifications/remove`, `POST /notifications/unsubscribe`. The remove/unsubscribe endpoints accept **either** authorization path: (a) an HMAC token (AD-15) from an off-device email link, **or** (b) an unauthenticated identifying body — `email` + `media_type` + `id` for remove, `email` alone for unsubscribe — from the in-app My List (FR14), the same trust model as create. `unsubscribe` deletes **every** entry for the email — pending *and* notified — leaving no PII residue.

### AD-13 — Email-link flow
- **Binds:** FR13
- **Prevents:** GET side-effects (mail-client prefetch triggering actions); the backend serving HTML
- **Rule:** Email links point to dedicated SPA routes (`/remove`, `/unsubscribe`) that carry the HMAC token; those routes call the corresponding `POST` endpoint. The Lambda API returns JSON only — it never renders HTML.

### AD-14 — Secrets & least-privilege IAM
- **Binds:** privacy/ops NFRs; all new infra
- **Prevents:** broad IAM grants; secrets committed or set out-of-band
- **Rule:** New secrets (SES config, HMAC signing key) are provided only through GitHub Actions secrets into the serverless env, alongside TMDB/OMDB. Each new Lambda's IAM role is scoped to exactly what it needs — write handlers to the single DynamoDB table; the job Lambda to Scan/Update that table plus `ses:SendEmail`. No wildcard-resource grants.

### AD-15 — Email-link token contract
- **Binds:** FR13; the minting side (AD-11) and the verifying endpoints (AD-12/AD-13)
- **Prevents:** the email-generating job and the verifying endpoints diverging on token format; a token minted for one action being replayed for another
- **Rule:** The link token is `base64url(HMAC-SHA256(secret, payload))` over a canonical payload of ordered fields `action` (`remove` | `unsubscribe`), `email`, and — for `remove` only — the entry sort key `<media_type>#<id>`. The payload travels beside the MAC in the link; verification recomputes the MAC over the received payload and rejects on mismatch. A token is valid **only for its embedded `action`** — a `remove` token cannot drive `unsubscribe`, and vice-versa. One signing secret (AD-14); no expiry in v1 (Deferred). Both AD-11 (mint) and AD-12 (verify) use this exact construction.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming | New entity: `NotificationEntry`. New client: `src/api/NotificationApi.ts` with resource-named methods (`createNotification`, `removeNotification`, `unsubscribe`) — no generic `getProviders`-style names that collide across clients. Routes kebab-case files; components PascalCase; `Base*` atoms. |
| Title identity | The pair `(media_type: 'movie' \| 'tv', numeric id)` everywhere — no global/composite ID. DynamoDB sort key `"<media_type>#<id>"` (e.g. `movie#603`). |
| Data & formats | Notification write bodies carry `providers` as an **array of numeric TMDB provider IDs** (the client reads the comma-joined `providers` cookie and sends an array); DynamoDB stores that list. Dates ISO-8601 UTC (`savedAt`). Error shape: a JSON object with an `error` string. Email-link token format is fixed by AD-15 (`base64url` HMAC). |
| Client storage | `region`, `providers`, `email` in cookies via `src/utils/cookies.ts`; My List items in `localStorage`. |
| State & cross-cutting | Reads via React Query keys / injected functions; writes via `useMutation`. Server writes unauthenticated + rate-limited (AD-12). Secrets via env only (AD-14). Logging = `console` → CloudWatch. CORS: the shared `headers` set `Origin: *` with a stray `Allow-Credentials: true` — inert today (the API uses no cookies; `email` travels in the request body), inherited by new writes; the wildcard-plus-credentials mismatch is a pre-existing cleanup (see Deferred), not a CSRF vector for unauthenticated writes. |

## Stack

Pinned; verified current at authoring (2026-07-09). The code owns exact ranges once written.

| Name | Version |
| --- | --- |
| React / react-dom | ^19.1.0 |
| TypeScript | ^5.9.3 |
| Vite | ^7.3.1 |
| @tanstack/react-router | ^1.130.12 |
| @tanstack/react-query | ^5.84.1 |
| @mui/material | ^7.3.1 |
| tailwindcss (dormant — MUI `sx` is the styling convention) | ^4.1.11 |
| msw | ^2.10.4 |
| serverless (framework) | ^4.33.0 |
| Lambda runtime | nodejs24.x |
| vitest | ^4.1.0 |
| @aws-sdk/client-dynamodb *(new)* | 3.1082.0 |
| @aws-sdk/lib-dynamodb *(new)* | 3.1082.0 |
| @aws-sdk/client-sesv2 *(new)* | 3.1082.0 |
| Node `crypto` (HMAC, built-in) *(new)* | — (runtime) |
| AWS EventBridge schedule *(new)* | serverless `schedule` event |

## Structural Seed

### System / container view

```mermaid
flowchart LR
  browser["Browser SPA<br/>My List: localStorage<br/>email/region/providers: cookies"]
  api["Lambda API<br/>functions/handler.ts"]
  job["Weekly job Lambda"]
  ddb[("DynamoDB<br/>notifications")]
  ses["AWS SES"]
  tmdb["TMDB v3 / OMDb"]
  browser -->|HTTPS JSON| api
  api --> tmdb
  api -->|create / delete entry| ddb
  job -->|Scan pending| ddb
  job -->|check availability| tmdb
  job -->|send email| ses
  ses -.->|links back to SPA routes| browser
```

### Deployment & environments

```mermaid
flowchart TB
  secrets["GH Actions secrets:<br/>TMDB, OMDB, SES cfg, HMAC key, AWS creds"] --> gha["GitHub Actions<br/>push to master"]
  gha -->|serverless deploy| aws
  gha -->|gh-pages| pages["GitHub Pages SPA<br/>base /play-port/, hash routing"]
  subgraph aws["AWS eu-central-1"]
    apigw["API Gateway HTTP API"]
    lam["Lambdas: proxy + write + weekly job"]
    eb["EventBridge schedule ~weekly"]
    ddb2[("DynamoDB")]
    sesr["SES verified domain"]
    apigw --> lam
    eb --> lam
    lam --> ddb2
    lam --> sesr
  end
```

Environments: one **prod** (AWS + Pages) and **local** (`serverless offline` + `vite dev`, MSW mocking the API). No staging.

### Core-entity model

Two independent stores (AD-8) — no relationship between them:

```mermaid
erDiagram
  NOTIFICATION_ENTRY {
    string email PK
    string sk PK "media_type#id"
    string name
    string region
    list providers "numeric TMDB provider ids"
    string savedAt "ISO-8601 UTC"
    string status "pending|notified"
  }
  MY_LIST_ITEM {
    string media_type
    number id
    string name
    string poster
  }
```

`NOTIFICATION_ENTRY` is server-side (DynamoDB); `MY_LIST_ITEM` is client-side (`localStorage`).

### Source-tree deltas

```text
src/
  routes/
    mylist.tsx          # My List view (new)
    unsubscribe.tsx     # token -> POST /notifications/unsubscribe (new)
    remove.tsx          # token -> POST /notifications/remove (new)
  pages/
    MyListPage.tsx      # new
  api/
    NotificationApi.ts  # new write client (create / remove / unsubscribe)
  # save affordance added to TitlePage + TitleItem
functions/
  handler.ts            # + createNotification, removeNotification, unsubscribe, weeklyRecheck
serverless.yml          # + write functions, schedule fn, DynamoDB table, IAM, SES env
src/mocks/handler.ts    # + MSW mocks for the new endpoints
```

## Capability → Architecture Map

| Capability (PRD) | Lives in | Governed by |
| --- | --- | --- |
| FR1–FR5 Watchlist & My List | `routes/mylist` + `MyListPage`, save affordance on `TitlePage`/`TitleItem`, `localStorage` | AD-3, AD-8, AD-9 |
| FR6–FR9 Email capture & identity | `email` cookie, `POST /notifications` | AD-8, AD-12, AD-2 |
| FR10 Notification entry record | DynamoDB table (`functions/handler.ts`) | AD-7, AD-8 |
| FR11 Weekly recheck | EventBridge schedule + job Lambda | AD-10, AD-9 |
| FR12 Send "now available" email | SES + job Lambda | AD-11, AD-10 |
| FR13 Remove / unsubscribe links | SPA `/remove`, `/unsubscribe` routes → POST endpoints + HMAC token | AD-12, AD-13, AD-15 |
| FR14 Remove cancels entry | `NotificationApi.removeNotification` → `POST /notifications/remove` | AD-12, AD-8 |
| FR15 Availability semantics | shared flatrate-only provider match (the `getMovieProviders`/`getTvProviders` `.flatrate` logic — **not** `isTitleAvailable`) | AD-9 |
| NFR Privacy / minimal PII / unsubscribe | AD-7 (fields), AD-12 (unsubscribe), AD-14 (IAM/secrets) | — |
| NFR Deliverability | AD-11 | — |
| NFR Cost / reliability (weekly, best-effort) | AD-10 | — |

## Deferred

Pushed down with a revisit condition — the half of the contract that keeps the spine lean:

- **Email double-opt-in** — no verification in v1 (PRD FR7); abuse is bounded by rate-limiting (AD-12) + non-enumerable HMAC links (AD-13). Revisit if abuse or deliverability degrades.
- **Notification-entry lifetime / expiry** — entries for titles that never land are checked indefinitely. Revisit adding a TTL if storage/check cost grows.
- **Snapshot → live re-sync** — v1 checks against region+providers snapshotted at save time; a later version could re-sync to current preferences on a My List visit.
- **DynamoDB `status` GSI** — the weekly job Scans; add a sparse GSI on pending entries only when volume makes the Scan costly.
- **SES DLQ / retry** — send failures are best-effort in v1 (a missed entry is retried next weekly run); add a dead-letter queue if deliverability needs hardening.
- **Bounce/complaint handling & notification metrics** — the PRD names bounced emails + unsubscribe rate as counter-signals; v1 relies on CloudWatch Logs only. Add SES bounce/complaint topics + metric tracking when deliverability needs watching.
- **Email-link token expiry** — AD-15 tokens carry no TTL in v1; add an issued-at + max-age if link replay/sharing becomes a concern.
- **CORS wildcard + credentials cleanup** — `Access-Control-Allow-Origin: *` with `Access-Control-Allow-Credentials: true` (`functions/handler.ts:12-16`) is a pre-existing inconsistency (inert — no cookies); collapse to a single coherent scheme opportunistically.
- **Pre-existing tensions (not owned by this feature)** — cookie write-asymmetry (reads centralized in `src/utils/cookies.ts`, writes inline in `MainPage`), the duplicated router-context type (`RouterContext` in `__root.tsx` vs `RouteContext` in `main.tsx`), and the `getProviders` method-name collision between `TitleApi` and `ProviderApi`. Ratified as-is; fix opportunistically.
