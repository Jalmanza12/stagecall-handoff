# StageCall handoff package

Documentation package for **StageCall**, a gig marketplace prototype for local artists and venues. The live app is at https://jmainord-cell.github.io/StageCall-App/; this package covers version `main @ 187852a`, checked 2 Dec 2026.

**Start here:** open [`index.html`](index.html) (locally, or on this repo's GitHub Pages site).

| Part | Files |
|---|---|
| 01 Visualize | [`infographic.svg`](infographic.svg) / [`.png`](infographic.png) · [`overview.html`](overview.html) · [`text-summary.md`](text-summary.md) |
| 02 Document | [`guide.html`](guide.html) · [`guide.pdf`](guide.pdf) |
| 03 Showcase | [`showcase.mp4`](showcase.mp4) (source: [`source/video/`](source/video/)) |
| 04 Prove | [`test-report.md`](test-report.md) · [`evidence/`](evidence/) · [`changelog.md`](changelog.md) · [`changelog-update-prompt.md`](changelog-update-prompt.md) |
| All parts | [`tool-log.md`](tool-log.md) · [`reflection.md`](reflection.md) |

## Rerun the tests

```bash
cd source/tools && npm install
STAGECALL_PW='<demo password>' node drive.mjs flows/booking-flow.mjs
```

The demo password is not in this repository; ask the StageCall team. The run uses the two fictional sample accounts and undoes its changes at the end.

## Rebuild the video

```bash
cd source/video && npm install
npx remotion render src/index.ts Showcase ../../showcase.mp4
```
