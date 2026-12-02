# StageCall: text summary

*The plain-text version of the information in `overview.html` and `infographic.svg`, kept to compare the formats (see the reflection).*

**What it is.** StageCall is a gig marketplace prototype for local artists (DJs, bands, solo musicians, singers) and the venues that book them, built for small towns and whole states rather than big cities. The sample data is set in Arkansas, with home in Fayetteville. The live app is https://jmainord-cell.github.io/StageCall-App/ (version `main` @ `187852a`, checked 2 December 2026).

**Who it's for.** Venue owners who need an act for a night, and artists looking for paid gigs within driving distance.

**How it works.** A venue posts a gig: type of act, date, start time, pay, style, how far to reach (town, region or statewide) and whether it helps with travel. Artists in range see it under Gigs near you and tap Apply. The venue opens the gig under Your gigs, sees who applied, and taps Book (or Decline). The artist then sees "You're booked. See you there!" and the show appears under Profile → Upcoming. Booked gigs show as live shows on the Map. There is also a Musicians board where bands and singers find each other, a Reels feed, and profiles with social links and uploads.

**Current status.** Tested on 2 December 2026 on the live app: sign-in, applying, booking, undoing a booking and withdrawing all work, and the results are saved (they survive a page refresh). A fix from 1 December (an outdated saved `api.js` crashing Profile) was reproduced before and after the fix and works.

**Limitations.** The "Try as an artist / Try as a venue" buttons don't sign in yet because the demo password isn't set, so new users must create an account. Not built yet: editing your profile after sign-up, seeing gig invitations as an artist, messaging, payments and deposits, and a fan/listener role. The sample artists and venues are fictional. Tested in Chrome at phone size only.

**Next steps.** Switch on the demo login (team decision), add profile editing, show invitations to artists, add messaging, and test on Safari and real phones.
