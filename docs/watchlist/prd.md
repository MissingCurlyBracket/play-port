---
title: 'Play-port — Watchlist & Availability Notifications'
status: final
created: 2026-07-08
updated: 2026-07-08
---

# Play-port — Watchlist & Availability Notifications

## 1. Summary

Play-port helps people find where to stream a movie or show on the services they already pay for. Today, when something you want isn't on your services, there's nothing to do but remember to check back later.

This feature adds a **watchlist** you can save any title to, and — for titles that aren't yet on your providers — play-port **emails you once, when the title becomes available**, so you never have to re-check.

Scoped for a hobby project: **no accounts or passwords**. Your email address is your identity for notifications; a lightweight **per-device list** ("My List") gives you an at-a-glance view of what you saved.

## 2. Problem & Context

- Play-port already computes, for a given title, whether it's on your selected providers in your region (the existing `isTitleAvailable` where-to-watch logic).
- But availability changes over time, and the only way to catch a change today is to manually re-open the title and look again.
- A user interested in a not-yet-available title has no way to be told when it lands — they must poll, so they miss it or give up.

## 3. Goals

- **G1.** Let users save any movie/TV title to a personal watchlist from where they browse.
- **G2.** For saved titles not currently on the user's providers, proactively email them (once) when the title becomes available on those providers in their region.
- **G3.** Remove the need to manually re-check availability.
- **G4.** Stay lean and privacy-light: no accounts, minimal stored data.

**Success signals (hobby-light):** users save titles and at least some receive a useful "now available" email. **Counter-signal to watch:** unsubscribe rate and bounced/undeliverable emails stay low.

## 4. Non-Goals

- No user accounts, passwords, or third-party login.
- No cross-device sync of the watchlist (per-device list; email is the only cross-device thread).
- No rent/buy availability — **subscription (flatrate) only**.
- No in-app push, SMS, or channels beyond email (v1).
- No social features, sharing, or recommendations.
- No real-time alerts — a weekly check is sufficient.

## 5. Users & Primary Journey

**Who:** an existing play-port visitor who has set their region + providers and wants to watch something that isn't on their services yet.

**Journey — Sam, a casual streamer:**
1. Sam looks up *Dune: Part Two*, sees "Not on your services yet."
2. Sam clicks **Notify me when it's available** and enters an email once. play-port confirms: "We'll email you when it lands on your services."
3. Sam also saves a couple of shows that *are* available, just to remember them — they appear in **My List**.
4. Weeks later, *Dune: Part Two* hits one of Sam's providers. play-port emails Sam a link to watch. Sam clicks through and watches; the entry retires.

## 6. Functional Requirements

### A. Watchlist & My List
- **FR1.** From a title's page and from a search/browse result, the user can **save** a title to their watchlist.
- **FR2.** Saved titles appear in a **My List** view showing title, type (movie/TV), poster, and current availability status ("Available on your services" vs "Waiting — not yet on your services").
- **FR3.** The user can **remove** a title from My List.
- **FR4.** My List is stored **per-device** (in the browser) and reflects titles saved on that device. Cross-device viewing is out of scope (see Non-Goals).
- **FR5.** Opening a title from My List navigates to its title page.

### B. Email capture & identity
- **FR6.** When a user saves a title that is **not currently available** on their providers, play-port prompts for an email address (once) to enable notification.
- **FR7.** The email is remembered on the device so subsequent saves don't re-prompt. Stored client-side; **no verification / double opt-in in v1** (see Deferred Decisions & Risks).
- **FR8.** Saving an **available** title requires no email.
- **FR9.** If the user declines to provide an email, the title is still saved to My List, but no proactive email is scheduled (status remains visible in My List on the next visit).

### C. Availability notification
- **FR10.** For each saved-but-unavailable title with an email, play-port records a notification entry: email, title (type + id + name), region, selected provider IDs, saved-at. Region + providers are **snapshotted at save time**.
- **FR11.** A background process re-checks these entries **about once per week** against the title's current availability, using **flatrate** offerings in the snapshotted region matched to the snapshotted provider IDs.
- **FR12.** When a title becomes available, play-port sends a **single** email naming the title and the provider(s) it's now on, with a link to the title page; the entry is then retired.
- **FR13.** Every notification email includes one-click links to **remove that title** and to **unsubscribe from all** notifications for that email.
- **FR14.** Removing a saved-unavailable title from My List (on a device where the email is known) also cancels its notification entry.

### D. Availability semantics
- **FR15.** "Available" = the title appears in the **flatrate (subscription)** offerings of at least one of the user's selected providers, in their region — consistent with play-port's existing where-to-watch filtering.

## 7. Cross-cutting NFRs (light)

- **Privacy.** Store only what FR10 lists; never share emails; honor unsubscribe promptly.
- **Deliverability.** Notification emails must reliably reach inboxes (sender configuration is an architecture concern).
- **Cost / scale.** Weekly batch checking, bounded to the saved-unavailable set; acceptable for hobby volume.
- **Reliability.** Best-effort; a missed weekly run just delays a notification, never loses a saved entry.
- **Consistency.** My List and title pages reuse play-port's existing availability logic so status matches what the app already shows.

## 8. Deferred Decisions & Risks

All assumptions above are ratified for v1. The following are consciously deferred — none block UX or architecture:

- **Email verification (deferred).** v1 has no double opt-in — a typo'd email fails silently, and someone could enter another person's address. _Revisit if abuse or deliverability becomes a problem._
- **Entry lifetime (deferred).** Entries for titles that never become available are checked indefinitely. _Revisit adding an expiry (e.g., stop after N months) if storage/check cost grows._
- **Snapshot → live re-sync (future enhancement).** v1 checks against the region + providers snapshotted at save time; a later version could re-sync to current preferences on a My List visit.

---

_Technical implications (net-new storage, scheduler, email sender, write endpoints) are captured in [`prd-addendum.md`](./prd-addendum.md) for the architecture phase — this app is currently a stateless read-only proxy._
