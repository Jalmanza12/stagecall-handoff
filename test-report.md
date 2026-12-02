# StageCall test report

**Tested by:** an AI agent (Claude Code) operating the real app in Google Chrome through Playwright, under my supervision. I reviewed every result and screenshot.
**Date:** 2026-12-02 (times in UTC)

## Environment

| | |
|---|---|
| App version | `main` @ `187852a` (PR #4 merged 2026-12-01) |
| Where | Live site https://jmainord-cell.github.io/StageCall-App/ (Tests 1–2); local copies on `localhost` (Test 3) |
| Database | Live Supabase project (the app's only database) |
| Browser | Google Chrome 158.0.8127.89, headless, phone size 390 × 844 at 2× pixel density, reduced motion on |
| Driver | `playwright-core` 1.65.2, Node 26.7.0, macOS 26.6 |
| Test data | The two **fictional sample accounts** that ship with the app: Mara Voss (artist, `mara-voss@example.com`) and The Corner Stage (venue, `corner-stage@example.com`). No real people's data. |
| Scripts | `source/tools/drive.mjs` + `source/tools/flows/booking-flow.mjs`, `stale-api-check.mjs` |
| Raw results | `evidence/booking-flow-results.json`, `evidence/booking-flow-run.log`, `evidence/before-after/*.json` |

**Protecting the live app:** the only database is the live one, so the tests use the shared sample accounts and **undo everything they change**: the booking is cancelled and the application withdrawn at the end (the "cleanup" check). No code, settings or files in the app's GitHub repository were changed.

## Summary

| Test | Result |
|---|---|
| 1. Artist finds a gig and applies | **PASS** (4/4 checks) |
| 2. Venue reviews the applicant and books; artist sees it | **PASS** (4/4 checks) |
| 3. Before/after: Profile with an outdated saved `api.js` (PR #4 fix) | Before: **FAIL** (bug reproduced). After: **PASS** |
| Side check: "Try as a venue" demo button | **FAIL** (known issue: demo password not set) |
| Cleanup: sample data restored | **PASS** |

---

## Test 1: Artist finds a gig and applies

**Who:** an artist (Mara Voss). **Gig:** The Corner Stage · Singer · Jazz · Fri 8 PM · $180.

| # | Step | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1.1 | Sign in as the artist; Gigs tab opens | Corner Stage Fri gig shows **Apply** | Button says "APPLY" | PASS | `screenshots/04-artist-gigs.png` |
| 1.2 | Tap **Apply** | Button changes to **Withdraw application**; a note says "Applied · waiting on the venue" | Changed after 1.4 s; toast "Applied to The Corner Stage." | PASS | `screenshots/05-artist-applied.png` |
| 1.3 | Refresh the page, open Gigs again | Application is still there (saved to the database, not just on screen) | Button still says "WITHDRAW APPLICATION" | PASS | run log 19:45:29 |
| 1.4 | Open **Profile** | **Waiting to hear back** lists The Corner Stage | Listed, status APPLIED | PASS | `screenshots/06-artist-waiting.png` |

## Test 2: Venue books the artist; the artist sees the booking

**Who:** a venue (The Corner Stage), then the artist again, in a second browser.

| # | Step | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 2.1 | Sign in as the venue; tap the **Singer wanted · Fri** gig under Your gigs | Review sheet lists **Mara Voss** with **Decline** and **Book** | "1 applicant: Mara Voss", both buttons shown | PASS | `screenshots/07-venue-gigs.png`, `09-venue-review.png` |
| 2.2 | Tap **Book** | Banner "Mara Voss is booked for this gig"; status BOOKED; **Undo booking** button | All three shown after 1.2 s; toast "Booked Mara Voss." | PASS | `screenshots/10-venue-booked.png` |
| 2.3 | As the artist: refresh, open Gigs | Fri gig says **"You're booked. See you there!"** | Shown | PASS | `screenshots/11-artist-booked.png` |
| 2.4 | Artist opens **Profile** | **Upcoming** now has two Corner Stage shows (Fri and Dec 11) | 2 shows listed | PASS | `screenshots/12-artist-upcoming.png` |
| 2.5 | Cleanup: venue taps **Undo booking**; artist taps **Withdraw application** | Gig is open again; artist's button says **Apply** | Button says "APPLY" | PASS | `screenshots/16-cleanup-unbooked.png` |

---

## Test 3: Before/after: the PR #4 fix (retrospective reproduction)

**Labelled retrospective:** the bug was fixed by a teammate on 2026-12-01 (`5bec8d9`), before this report. I did not capture it at the time. I reproduced it afterwards in an isolated local copy, without touching the live site.

**The bug (from the commit message):** for up to 10 minutes after an update, a browser could pair a new `index.html` with an old saved `api.js`. The old file has no `api.isDemo` helper, so the Profile screen broke.

**Setup (identical for both runs):**
- `api.js` from commit `e2e4eb7` (the version before the demo helpers existed), standing in for the outdated saved copy.
- **Before:** `index.html` and the rest of the app from `9dbf116` (just before the fix), served at `http://localhost:8801/`.
- **After:** `index.html` and the rest of the app from `5bec8d9` (the fix), served at `http://localhost:8802/`.
- Same browser, viewport, account (Mara Voss) and steps.

**Steps:** sign in as the artist → tap **Profile** → wait 1.5 s → check the screen and the browser's error log.
**Expected:** Profile shows Mara Voss, "Signed in as mara-voss@example.com" and Upcoming; no errors.

| | Before the fix (`9dbf116`) | After the fix (`5bec8d9`) |
|---|---|---|
| What happened | Tapping Profile did nothing; the screen stayed on Gigs | Profile opened normally |
| Page errors | `api.isDemo is not a function` | none |
| Result | **FAIL (bug reproduced)** | **PASS** |
| Evidence | `before-after/before-profile.png`, `before.json`, `before-run.log` | `before-after/after-profile.png`, `after.json`, `after-run.log` |

**Regression check:** `flows/stale-api-check.mjs` exits with code 1 on the before build and 0 on the after build. Run it against any future build with an older `api.js` to catch this bug coming back.

**Related workflows rerun after the fix:** Tests 1 and 2 above run on the current live version, which includes the fix; both pass.

---

## Side check: demo buttons

| Step | Expected | Actual | Result | Evidence |
|---|---|---|---|---|
| On the sign-in screen tap **Try as a venue** | Signs in to The Corner Stage sample account | Fills in the email only; toast "The sample login isn't switched on yet. Ask the Stagecall team for the demo password." | **FAIL** | `screenshots/03-demo-button-not-on.png` |

The demo password in `api.js` (`DEMO`) was left empty. This is a setting, not a code bug, and it's for the team to decide; I did not change it. Until then, new users have to **Create account** (see the user guide).

## Limitations and what was not tested

- **Sign-up and profile setup:** not run end to end, to avoid adding new accounts to the live database. The screens were captured (`02-create-account.png`), and the guide's sign-up steps should be checked by a person creating a real account.
- **Posting a new gig:** the form was captured (`08-venue-post-form.png`) but not submitted, because the app has no way to delete a gig and it would stay on the shared live board.
- **Uploads, Reels likes, Musicians board responses, and the desktop layout** were looked at but not tested.
- **One browser** (Chrome) at **one phone size**; Safari, Firefox and real phones were not tested.
- **Timing:** Apply and Book took 1.0–1.5 s to show their result on this connection. My first runs waited only 1.5 s and sometimes recorded a false FAIL; the final runs wait for the result (up to 10 s) and log how long it took.
- **Minor:** the site has no favicon, so every load logs a harmless 404.
