# StageCall changelog

Built from the Git history of the team repository, `jmainord-cell/StageCall-App`, branch `main`. Every entry cites a commit and can be checked with `git show <commit>`. The project has no version tags, so each merged pull request counts as a release. Dates are commit dates (Central Time).

Last reviewed: 2026-12-02. Latest commit: `187852a`, which is the version live at https://jmainord-cell.github.io/StageCall-App/.

---

## PR #4: Stale-file fix (2026-12-01)

### Fixed
- **The Profile screen could break right after an update.** A browser that still had an old copy of `api.js` saved would pair it with the new page. Tapping Profile then failed with `api.isDemo is not a function`. The page now loads `api.js?v=2026-12-01`, and the demo helpers are guarded. (`5bec8d9`, merged in `187852a`)
  - Evidence: reproduced before and after the fix in `evidence/before-after/`. See Test 3 in `test-report.md`.

## PR #3: Demo sign-in and credits (2026-12-01)

### Added
- **Try as an artist / Try as a venue** buttons on the sign-in screen, for the class screening. (`9dbf116`)
- **About & credits** screen: what is real and what is sample, plus credits for the media, map, data and fonts. (`9dbf116`)

### Known issues
- **The demo buttons are not switched on in the live app.** The demo password in `api.js` (`DEMO`) is empty, so the buttons only fill in the email and show "The sample login isn't switched on yet." Verified 2026-12-02 (`evidence/screenshots/03-demo-button-not-on.png`).

## PR #2: Real media and desktop layout (2026-11-28)

### Added
- **Stock reels**: free Pexels clips and photos in `media/sample/`, with credits in `media/CREDITS.md`. (`e2e4eb7`)
- **Desktop layout** at 1024 px and wider: sidebar tabs, multi-column gig wall, bigger map. (`e2e4eb7`)

### Improved
- **Social links really open**: Instagram, YouTube, Spotify and SoundCloud are checked and shown as cards; YouTube, Spotify and SoundCloud play on the profile. (`e2e4eb7`)

## PR #1: Database, accounts and uploads (merged 2026-11-28; commits 2026-11-07 → 11-11)

### Added
- **Accounts**: sign up and sign in with email and password, then create an artist or venue profile. (`34d5e63`)
- **My events** on Profile: upcoming bookings, past events and what's still waiting. (`ce8d6df`, `34d5e63`)
- **Musicians board**: bands and solo artists post what they need; others tap "I'm interested"; the poster picks one with Team up or Pass. (`ffd1c36`)
- **Reels, likes, follows, saved venues, invites, social links and uploads** (video, audio, photos up to 50 MB) saved to the database. (`17519f3`)
- **Live shows on the map**: a booked gig becomes a live show. (`962f250`)
- **Arkansas sample data**, with home in Fayetteville and 4 sample live shows. (`1c4d84e`)
- **Sample gig dates refresh every night** to the coming Fri/Sat/Sun, so a demo never shows stale dates. (`f8792c0`)

### Improved
- **Booking takes one step**; a venue can **undo a booking** or **undo a decline**. (`652d2cd`)
- **Gigs and posts you responded to stay visible** even if they move out of range. (`ffd1c36`)
- **Sign out** shown under your name on Profile. (`e1369d1`)
- README links to the live app. (`ac94d5a`, `5dd35c9`)

### Fixed
- **Database helper functions locked down** after the Supabase security advisor flagged them. (`afa73a7`)

## Before the pull requests (2026-10-03 → 11-07)

### Added
- First commit, `index.html` prototype and README. (`92332a5`, `fdc85ae`)
- **Database design**: Supabase/PostgreSQL schema, row-level security policies and seed data. (`fb98d8b`)
- **Applicant review, booking flow, Musicians board** and an **accessibility pass** (keyboard, screen-reader labels, focus handling). (`17476af`)
- **Live map** of Arkansas, the **punk flyer** visual design, and the backend setup guide. (`30721eb`)

---

## Known issues (as of 2026-12-02)

Found while testing the live app; see `test-report.md`.

| Issue | Who notices | Evidence |
|---|---|---|
| "Try as an artist / venue" buttons don't sign in (demo password not set) | Anyone without an account | `evidence/screenshots/03-demo-button-not-on.png` |
| No site icon (favicon): the browser logs a 404 for `/favicon.ico` | Nobody (harmless) | `evidence/booking-flow-run.log` |
| After a refresh the app reopens the last tab you were on, not Gigs | Artists returning to check a booking | observed in Test 1 |
| A tap on Apply or Book takes about 1–1.5 s to show its result | Everyone on a slow connection | `apply round-trip` / `book round-trip` lines in the run log |
| **Not built yet** (from the README): editing your profile after sign-up, seeing gig invitations as an artist, messaging, payments, a fan role | — | `README.md`, "Not built yet" |

Maintenance: see `changelog-update-prompt.md`.
