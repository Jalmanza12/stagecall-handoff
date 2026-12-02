# Reflection (200–300 words)

> **To write yourself.** The assignment asks for your own reflection. Replace this whole file with your 200–300 words. The notes below are facts from the work to draw on; they are not the reflection.

**Prompts to answer:** Who is the next person and what do they need? Which tools did you try and use, and how useful were they? Compare the text and visual/interactive versions for speed of finding information, clarity, omissions and best context. What assets did you reuse? What did you correct by hand, and what is still unverified or limited? Which workflow will you keep using and why?

---

### Facts you can use

- **Next person:** a venue owner or an artist trying StageCall for the first time. They need to know how to get in (the demo buttons don't work, so they must create an account), how to post or apply, and what happens next.
- **Tools:** see `tool-log.md`. Used: Playwright + Chrome, Remotion, hand-written SVG, Chrome PDF export, `sips`, Remotion's FFmpeg. Investigated but not used: system FFmpeg, ImageMagick, Claude in Chrome.
- **Text vs. visual:** `text-summary.md` and `overview.html` hold the same facts.
  - Text: 5 short paragraphs, fast to read top to bottom, but "what's tested vs. planned" is buried mid-paragraph.
  - Overview: the status filter answers "what's broken?" in one tap (3 known issues), the role toggle shows only your own steps, and screenshots show what the screens look like. It's slower to skim on paper and needs a browser.
  - The text is better pasted into an email or a submission box; the overview is better for a first visit.
- **Reused assets:** the same live-app screenshots appear in the test report, the guide, the overview and the video. The same facts appear in the infographic, the overview, the changelog and the guide's FAQ. The before/after run reuses the test scripts.
- **Corrected by hand:**
  - The infographic claimed "post" was tested; it wasn't.
  - The test script recorded false failures (timing) and checked the wrong tab after a refresh.
  - A CSS bug left both role sections showing in the overview.
  - The video's result scene had phones covering the heading.
  - The guide's "checked by" line was left for you to sign, not claimed.
- **Still unverified or limited:**
  - Sign-up and posting a gig were not submitted, to keep the shared live database clean.
  - "Booked gig turns green on the Map" comes from the README.
  - Tested only in Chrome at phone size.
  - The PR #4 before/after is a retrospective reproduction.
- **Workflow worth keeping:** scripted browser runs that take real screenshots and undo their own changes. They can be rerun before every demo and give the guide, tests and video the same source.

**Guide check (do this before writing):** follow `guide.html` on your phone as a new user, note anything that didn't match, and fill in the "Checked by hand" line at the end of the guide.
