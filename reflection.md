# Reflection

The next person for StageCall would be  a venue owner or an artist opening the app for the first time. They don't need the architecture, what they need to know is how to get in, how to post or apply, and what happens after someone taps Book. The biggest surprise was that the demo buttons don't sign anyone in, so the guide tells new users to create an account and lists the buttons as a known issue.

I investigated ten tools and used seven. Playwright driving Chrome was the most useful: an AI agent ran the real booking loop, took every screenshot and undid its own changes, so the tests, guide and video all share one source. Remotion turned those screenshots into a 72-second video, but it required writing code. System FFmpeg, ImageMagick and Claude in Chrome weren't available, so I used substitutes.

When it comes to comparing formats, the text summary is the quickest to read and the easiest to paste into an email, but it buries what's tested versus planned in a paragraph. The interactive overview answers "what's broken?" in one tap and lets each role see only its own steps, but it needs a browser.

The AI output still needed human correction. The first infographic claimed posting a gig was tested when it wasn't, the test script reported false failures because of fixed waits, and a CSS bug showed both roles at once. Some things remain unverified: sign-up and posting weren't submitted, to keep the live database clean; the green Map pin comes from the README; and testing covered only Chrome at phone size.

The workflow I'll keep is scripted browser runs that capture real screenshots and clean up after themselves, because they can be rerun before every demo.
