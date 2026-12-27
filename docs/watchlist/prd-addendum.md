# Addendum — Technical Implications for Architecture

This is capability-adjacent depth captured for the **architecture phase**. It is not part of the PRD's WHAT; it flags the HOW that this feature forces, because play-port today is a **stateless, read-only TMDB/OMDb proxy + static SPA** with no foundation for any of it.

## Net-new pillars required (none exist today)

1. **Server-side persistence** — a store for notification entries (`email`, `media_type`+`id`, `title name`, `region`, `provider IDs`, `saved-at`, `status`). Must be queryable for the weekly batch. Candidate: DynamoDB (fits Lambda + eu-central-1, cheap at hobby scale). No datastore or IAM for one exists yet.
2. **Scheduled background job** — a ~weekly trigger (candidate: EventBridge/CloudWatch cron) invoking a Lambda that re-checks pending entries. No `schedule` events, cron, queue, or event bus exist today.
3. **Email sender** — candidate: AWS SES (verified sender domain; SPF/DKIM/DMARC for deliverability; note SES sandbox limits initially). Unsubscribe/remove links via signed stateless tokens or entry IDs. No SES/SNS or notification integration exists today.
4. **Write endpoints** — every current endpoint is a read-only `GET` proxy. This feature needs writes: create/save entry, remove entry, unsubscribe/confirm. New handler exports in `functions/handler.ts` + `infra/ApiStack.ts` entries + MSW mocks in `src/mocks/handler.ts`.

## Reuse (already in the codebase)

- **Availability check:** `isTitleAvailable()` — `functions/handler.ts:792-803` (canonical "on user's providers in region"). The weekly batch should reuse this / the `watch/providers` fetch logic. Note the existing providers endpoints look at `flatrate` only, while `isTitleAvailable` also checks `rent`/`buy` — for this feature, constrain to **flatrate** (see FR15).
- **Title identity:** `(media_type: 'movie' | 'tv', numeric id)` — no composite/global ID anywhere; use the pair as the key.
- **Providers endpoints & clients:** `getMovieProviders`/`getTvProviders` (`functions/handler.ts:245-457`); `TitleApi.getProviders` (`src/api/TitleApi.ts:42-68`).

## Frontend implications

- **Device-local list:** no client storage abstraction exists today — only `region`/`providers` cookies via `src/utils/cookies.ts`. My List needs browser storage (localStorage) for saved titles; email remembered client-side (cookie).
- **Save affordance hook points:** `TitlePage` (`src/pages/TitlePage.tsx`, esp. metadata column / "No streaming options found" empty state) and `TitleItem` molecule (`src/components/molecules/TitleItem.tsx`, top-right chip area).
- **New route:** a "My List" page under `src/routes/` (TanStack Router, hash history; regenerates `routeTree.gen.ts`).
- **Server state:** TanStack Query; new query/mutation hooks for save/remove/list-status.

## Constraints & watch-outs

- **Static frontend:** GitHub Pages hosts the SPA (hash routing, base `/play-port/`) — fine for a client-only list, but all persistence/notification must live in the Lambda backend.
- **Deliverability & privacy:** storing emails introduces a (small) PII responsibility even at hobby scale — honor unsubscribe, store minimum, verified sender.
