---
inputDocuments:
  - docs/watchlist/prd.md
  - docs/watchlist/prd-addendum.md
  - docs/watchlist/architecture.md
---

# play-port - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for play-port's **Watchlist & Availability Notifications** feature, decomposing the requirements from the PRD and Architecture Spine into implementable stories. There is no UX design contract for this feature, so no UX Design Requirements are extracted.

The feature is organized into **2 user-value epics** and **4 stories**. play-port is today a stateless, read-only TMDB/OMDb proxy (React SPA on GitHub Pages + AWS Lambda backend); this feature adds a per-device watchlist (client-only) plus a net-new event-driven notification pillar (DynamoDB + write endpoints + weekly job + SES email).

## Requirements Inventory

### Functional Requirements

FR1: From a title's page and from a search/browse result, the user can save a title to their watchlist.
FR2: Saved titles appear in a My List view showing title, type (movie/TV), poster, and current availability status ("Available on your services" vs "Waiting — not yet on your services").
FR3: The user can remove a title from My List.
FR4: My List is stored per-device (in the browser) and reflects titles saved on that device; cross-device viewing is out of scope.
FR5: Opening a title from My List navigates to its title page.
FR6: When a user saves a title that is not currently available on their providers, play-port prompts for an email address (once) to enable notification.
FR7: The email is remembered on the device so subsequent saves don't re-prompt; stored client-side, with no verification / double opt-in in v1.
FR8: Saving an available title requires no email.
FR9: If the user declines to provide an email, the title is still saved to My List, but no proactive email is scheduled.
FR10: For each saved-but-unavailable title with an email, play-port records a notification entry (email, title type + id + name, region, selected provider IDs, saved-at); region + providers are snapshotted at save time.
FR11: A background process re-checks these entries about once per week against the title's current availability, using flatrate offerings in the snapshotted region matched to the snapshotted provider IDs.
FR12: When a title becomes available, play-port sends a single email naming the title and the provider(s) it's now on, with a link to the title page; the entry is then retired.
FR13: Every notification email includes one-click links to remove that title and to unsubscribe from all notifications for that email.
FR14: Removing a saved-unavailable title from My List (on a device where the email is known) also cancels its notification entry.
FR15: "Available" = the title appears in the flatrate (subscription) offerings of at least one of the user's selected providers, in their region — consistent with play-port's existing where-to-watch filtering.

### NonFunctional Requirements

NFR1 (Privacy): Store only the fields FR10 lists; never share emails; honor unsubscribe promptly. (AD-7, AD-12)
NFR2 (Deliverability): Notification emails must reliably reach inboxes — verified sender domain with SPF/DKIM/DMARC. (AD-11)
NFR3 (Cost / scale): Weekly batch checking, bounded to the saved-unavailable set; acceptable for hobby volume. (AD-10)
NFR4 (Reliability): Best-effort — a missed weekly run just delays a notification, never loses a saved entry. (AD-10)
NFR5 (Consistency): My List and title pages reuse play-port's existing availability logic so status matches what the app already shows. (AD-9)

### Additional Requirements

_Technical requirements from the Architecture Spine that shape the stories. play-port is brownfield — there is **no starter template**, so no project-setup story is required. Infra is created in the first story that needs it._

- AR1 (AD-7): A single DynamoDB `notifications` table — partition key `email`, sort key `"<media_type>#<id>"`, attributes exactly `name`, `region`, `providers` (list of numeric TMDB IDs), `savedAt`, `status` (`pending`|`notified`). No other server datastore. Created in Story 2.1.
- AR2 (AD-12): Three write endpoints — `POST /notifications`, `POST /notifications/remove`, `POST /notifications/unsubscribe` — POST-only, unauthenticated (email is the identity), API-Gateway rate-limited.
- AR3 (AD-15): HMAC email-link token contract — `base64url(HMAC-SHA256(secret, payload))` over ordered fields `action` (`remove`|`unsubscribe`), `email`, and (remove only) the sort key; action-bound; one signing secret; no expiry in v1. One shared helper (verify in Story 2.2, mint in Story 2.3).
- AR4 (AD-10): A single EventBridge (~weekly) schedule invoking one `weeklyRecheck` job Lambda.
- AR5 (AD-11): AWS SES email delivery from a verified sender domain (SPF/DKIM/DMARC). Leaving the SES sandbox via a one-time production-access request is a deployment prerequisite before real users can be emailed.
- AR6 (AD-14): Least-privilege IAM per new Lambda; all new secrets (SES config, HMAC signing key) supplied via GitHub Actions env alongside TMDB/OMDB — never committed.
- AR7 (AD-9): A shared flatrate-only availability predicate factored out of `getMovieProviders`/`getTvProviders`; it must **not** reuse `isTitleAvailable` (which also counts rent/buy and would violate FR15).
- AR8 (AD-8): New client storage — a per-device `localStorage` My List abstraction, plus an `email` cookie added to `src/utils/cookies.ts`.
- AR9: New dependencies — `@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`, `@aws-sdk/client-sesv2`, and Node built-in `crypto` (HMAC).
- AR10 (AD-2, AD-6): The additive rule — every endpoint change requires four coordinated edits (handler export in `functions/handler.ts` + function block in `serverless.yml` + MSW mock in `src/mocks/handler.ts` + method on the matching `src/api/*` client), with request/response DTOs hand-duplicated across the three surfaces.

### UX Design Requirements

N/A — no UX design contract exists for this feature. Visual/interaction affordances are described inline within the relevant story acceptance criteria (save control placement on `TitlePage`/`TitleItem`, My List layout, email prompt).

### FR Coverage Map

FR1: Epic 1 (Story 1.1) — save from title page and from search/browse results.
FR2: Epic 1 (Story 1.1) — My List view with poster, type, name, availability status.
FR3: Epic 1 (Story 1.1) — remove from My List (client); Epic 2 (Story 2.2) also cancels the server entry (see FR14).
FR4: Epic 1 (Story 1.1) — per-device `localStorage`.
FR5: Epic 1 (Story 1.1) — opening a title navigates to its title page.
FR6: Epic 2 (Story 2.1) — prompt for email once on an unavailable save.
FR7: Epic 2 (Story 2.1) — remember email client-side, no verification.
FR8: Epic 2 (Story 2.1) — available save needs no email.
FR9: Epic 2 (Story 2.1) — declined email still saves to My List, no entry.
FR10: Epic 2 (Story 2.1) — record notification entry with snapshotted region + providers.
FR11: Epic 2 (Story 2.3) — weekly recheck of pending entries.
FR12: Epic 2 (Story 2.3) — single "now available" email; entry retired.
FR13: Epic 2 (Story 2.3) — email carries remove + unsubscribe links, built on the endpoints + SPA routes from Story 2.2.
FR14: Epic 2 (Story 2.2) — in-app remove of an unavailable title cancels its entry.
FR15: Epic 2 (Story 2.3) — canonical flatrate-only semantics; also exercised client-side in Story 1.1 (My List status) and as the save-time gate in Story 2.1.

## Epic List

### Epic 1: My List — save and revisit titles
A visitor can save any movie/TV title on their device and see everything they've saved — with live availability — in a personal list, with no accounts and no backend.
**FRs covered:** FR1, FR2, FR3, FR4, FR5 (+ FR15 client-side status)

### Epic 2: Availability Notifications — get emailed once when a waiting title lands
For saved-but-unavailable titles, capture an email once and send a single "now available" email on a weekly recheck, with working one-click remove/unsubscribe.
**FRs covered:** FR6, FR7, FR8, FR9, FR10, FR11, FR12, FR13, FR14, FR15

---

## Epic 1: My List — save and revisit titles

A visitor can save any movie/TV title on their device and see everything they've saved — with live availability — in a personal list, with no accounts and no backend. This epic is entirely client-side (`localStorage` + existing providers reads); it delivers standalone value and enables Epic 2 without depending on it.

### Story 1.1: My List end-to-end (save/unsave, view, status, remove, open)

As a play-port visitor,
I want to save any title from where I browse and see my saved titles with their current availability,
So that I can remember and track them without re-searching.

**Acceptance Criteria:**

**Given** I am viewing a title's page (movie or TV)
**When** I click the save/unsave control in the metadata column (or in the "No streaming options found" empty state)
**Then** the title is added to My List in browser `localStorage` keyed by `(media_type, id)`
**And** the control reflects the saved state, and the saved state persists across a page reload.

**Given** I see a title in a search or browse result (the `TitleItem` molecule)
**When** I click the save control in the item's top-right chip area
**Then** the title is saved to My List storing exactly `{ media_type, id (numeric), name, poster }`
**And** clicking again unsaves it (toggle), with no duplicate entries, via a client storage abstraction that mirrors the `src/utils/cookies.ts` pattern.

**Given** I have saved one or more titles on this device
**When** I open the `/mylist` route (`src/routes/mylist.tsx` → `MyListPage`)
**Then** each saved title is listed with its poster, type (movie/TV), and name
**And** each shows an availability status of either "Available on your services" or "Waiting — not yet on your services".

**Given** a saved title and my selected region + providers (from cookies)
**When** My List computes that title's availability status
**Then** it reuses the existing providers logic (`TitleApi.getProviders` → `results[region].flatrate`) matched to my providers, with reads via React Query and prefetch in the route `loader`
**And** it counts only flatrate (subscription) offerings, never rent/buy (FR15 / AD-9).

**Given** a title shown in My List
**When** I click its remove control
**Then** it is deleted from `localStorage` and disappears from the view immediately
**And** removing an already-removed title is a no-op (idempotent).

**Given** a title shown in My List
**When** I click the title itself (not the remove control)
**Then** I navigate to that title's page at `/title/{media_type}/{id}`.

**Given** I save or remove titles in My List
**When** the action completes
**Then** no network write occurs — My List is `localStorage`-only and per-device
**And** a different device or browser shows its own independent list.

---

## Epic 2: Availability Notifications — get emailed once when a waiting title lands

For a saved title that isn't on the user's services yet, capture an email once and email them a single "now available" message the week it lands, with working one-click remove/unsubscribe. This epic introduces the net-new backend pillar (DynamoDB, write endpoints, HMAC tokens, weekly job, SES). Stories are ordered so that no story depends on a later one — in particular, the link endpoints and SPA routes (2.2) ship before the job that emits emails carrying those links (2.3).

### Story 2.1: Email capture + create notification entry

As a visitor saving a title that isn't on my services yet,
I want to give my email once and be enrolled for a one-time alert,
So that I don't have to keep re-checking whether it has landed.

**Acceptance Criteria:**

**Given** I save a title that is NOT currently available on my providers, and no email is remembered on this device
**When** the save is triggered
**Then** play-port prompts me for an email address exactly once.

**Given** I have already provided an email once on this device
**When** I later save another unavailable title
**Then** I am NOT re-prompted — the email is read from a cookie added to `src/utils/cookies.ts`
**And** the email is stored client-side with no verification / double opt-in (FR7).

**Given** I save a title that IS currently available on my providers
**When** the save is triggered
**Then** no email is requested
**And** no server notification entry is created (My List only) (FR8).

**Given** I am prompted for an email on an unavailable save
**When** I decline or dismiss the prompt
**Then** the title is still saved to My List
**And** no notification entry is created and no email is scheduled (FR9).

**Given** I provide (or already have) an email and save an unavailable title
**When** the client calls `POST /notifications` via a React Query `useMutation`
**Then** a notification entry is written with exactly `email` (PK), sort key `"<media_type>#<id>"`, `name`, `region`, `providers` (array of numeric TMDB IDs from the comma-joined cookie), `savedAt` (ISO-8601 UTC), `status='pending'`
**And** `region` + `providers` are snapshotted from my current preferences at save time (FR10).

**Given** a notification entry already exists for `(email, title)`
**When** `POST /notifications` is called again for the same `(email, title)`
**Then** it is a create-if-absent no-op
**And** it never resets an existing `notified` entry back to `pending`.

**Given** the notifications feature is provisioned
**When** the backend is deployed
**Then** a single DynamoDB `notifications` table (PK `email`, SK `"<media_type>#<id>"`) is declared in `serverless.yml` with the write-handler IAM role scoped to only that table
**And** `POST /notifications` is POST-only, unauthenticated, API-Gateway rate-limited, returns the standard error shape (400 missing param / upstream passthrough / 500) with the shared CORS `headers`
**And** the endpoint is added via the four co-edits — handler in `functions/handler.ts`, block in `serverless.yml`, MSW mock in `src/mocks/handler.ts`, and `NotificationApi.createNotification` — with the write DTO hand-duplicated across all three surfaces.

### Story 2.2: Remove & unsubscribe (endpoints, SPA routes, in-app cancel)

As a user,
I want to cancel one title's alert or opt out of all alerts, both from My List and from an email link,
So that I stay in control of my data.

**Acceptance Criteria:**

**Given** a remove request
**When** `POST /notifications/remove` is called with either (a) a valid HMAC `remove` token from an email link or (b) an identifying body of `email` + `media_type` + `id` from in-app
**Then** the matching notification entry is deleted from DynamoDB
**And** an invalid or mismatched token is rejected.

**Given** an unsubscribe request
**When** `POST /notifications/unsubscribe` is called with either (a) a valid HMAC `unsubscribe` token or (b) an `email` in the body
**Then** every entry for that email — pending AND notified — is deleted, leaving no PII residue.

**Given** the shared HMAC token helper introduced in this story
**When** a token is verified
**Then** it recomputes `base64url(HMAC-SHA256(secret, payload))` over ordered fields `action` (`remove`|`unsubscribe`), `email`, and — for `remove` only — the sort key `"<media_type>#<id>"`, and rejects on MAC mismatch
**And** a token is valid only for its embedded `action` (a `remove` token cannot drive `unsubscribe`, and vice-versa), uses one signing secret from env, and carries no expiry in v1
**And** this exact helper is reused by Story 2.3's mint side so the two cannot diverge.

**Given** a notification email link carrying an HMAC token
**When** I open the `/remove` (`remove.tsx`) or `/unsubscribe` (`unsubscribe.tsx`) SPA route
**Then** the route reads the token from the URL and calls the corresponding `POST` endpoint
**And** the Lambda API returns JSON only (never HTML), and all mutations are `POST` (never `GET`) so mail-client prefetch cannot trigger the action.

**Given** a saved-unavailable title in My List on a device where the email is known
**When** I remove it from My List (the control from Story 1.1)
**Then** the client also calls `POST /notifications/remove` with `email` + `media_type` + `id` to cancel its notification entry (FR14)
**And** removing an available / no-email title stays client-only with no server call.

**Given** each new write endpoint in this story
**When** it is added
**Then** the four co-edits are present (handler + `serverless.yml` block + MSW mock + `NotificationApi` method) with the request DTO hand-duplicated
**And** each endpoint's IAM role grants delete on the `notifications` table only.

### Story 2.3: Weekly recheck job + single "now available" email

As a user with a waiting title,
I want one email the week it lands on my providers,
So that I can watch it without ever re-checking.

**Acceptance Criteria:**

**Given** the notifications feature is deployed
**When** the single ~weekly EventBridge schedule fires
**Then** one `weeklyRecheck` job Lambda (declared in `serverless.yml`) runs
**And** its IAM role is scoped to Scan/Update the `notifications` table plus `ses:SendEmail` only.

**Given** pending notification entries exist
**When** the job runs
**Then** it Scans `status='pending'` and deduplicates TMDB availability lookups by title
**And** it determines availability using the shared flatrate-only predicate factored out of `getMovieProviders`/`getTvProviders` — explicitly NOT `isTitleAvailable` (which counts rent/buy) — evaluated against the `region` + `providers` snapshotted on each entry (FR11, FR15).

**Given** a pending entry whose title has become available on the snapshotted providers in the snapshotted region
**When** the job processes it
**Then** it sends exactly one SES email from the verified sender domain naming the title and the provider(s) it is now on, with a link to the title page (FR12)
**And** the email carries one-click remove and unsubscribe-all links minted via the AD-15 HMAC helper from Story 2.2 (FR13).

**Given** an entry that has just been emailed
**When** the job records the result
**Then** it flips that entry to `status='notified'` via a conditional update guarded on `status='pending'`
**And** a concurrent remove/unsubscribe cannot resurrect a stale `notified` ghost.

**Given** the job runs or re-runs
**When** it completes
**Then** it notifies nothing twice (idempotent), a missed run only delays and never loses an entry (best-effort)
**And** its activity is observable via CloudWatch Logs.

**Given** real users must be emailed in production
**When** preparing the production deployment
**Then** the SES sandbox is exited via a one-time production-access request and the sender domain is verified (SPF/DKIM/DMARC) before any real user email is sent.
