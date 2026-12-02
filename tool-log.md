# Tool log

Tools, skills and integrations I looked into for this package, what each did, and what I had to correct. The AI assistant was Claude Code (Claude Opus 5.5) in the terminal on macOS 26.6, used on 2 December 2026.

**Summary:** 9 investigated, 6 used successfully.

| # | Tool and source | Version | What I installed or enabled | Task, and output evidence | Human correction | How useful |
|---|---|---|---|---|---|---|
| 1 | **Playwright** (`playwright-core`, npm, Microsoft) driving my installed **Google Chrome** | 1.65.2 · Chrome 158.0.8127.89 | `npm i playwright-core` in `source/tools/`; no browser download, it uses the Chrome already on the Mac | The AI agent operated the live app: signed in with the sample accounts, applied, booked, undid. All 16 test screenshots and 11 guide screenshots. `source/tools/drive.mjs`, `flows/*.mjs`, `evidence/*.log` | 1) First runs recorded **false FAILs**: the script waited a fixed 1.5 s, but Apply/Book sometimes take longer. Changed it to wait for the result and log the time. 2) After a refresh the app reopens the last tab, so the script was checking the wrong screen. 3) An interrupted run left a real application on the shared demo account; added a reset step so every run starts clean and ends by undoing its changes. | **High.** Real screenshots and repeatable tests; the scripts can be rerun before every demo. |
| 2 | **Remotion** (remotion.dev, npm) | 4.0.548 | `npm i remotion @remotion/cli react@18 react-dom@18` in `source/video/`. I did **not** approve esbuild's install script (npm flagged it); rendering worked without it. | `showcase.mp4`: 72 s, 1920×1080, 6 scenes, wipes, zooms, captions. Source: `source/video/src/Showcase.tsx` | Test stills showed the result-scene phones covering the heading; moved them down. Kept only real screenshots, no invented UI. | **High**, though it needs code; the stills preview (`npx remotion still`) made checking fast. |
| 3 | **Hand-written SVG** (Claude writes the markup), exported to PNG with Chrome | — | Nothing to install | `infographic.svg` + `infographic.png` | The first draft said "post" was **tested**; it wasn't (the form was never submitted), so I changed it to "Tested, works: sign-in, apply, book, undo". Fixed an arrow crossing its label and a line running into the Status box. "Turns green on the Map" comes from the README and is **unverified** by the tests. | **High:** editable, small, and it matches the app's colors and fonts. |
| 4 | **Chrome PDF export** (Playwright `page.pdf`) | same as #1 | — | `guide.pdf` from `guide.html` | Added print CSS (page breaks before each part) so steps don't split across pages. | Medium: quick, but the PDF is large (~8 MB) because of the full-size screenshots. |
| 5 | **macOS `sips`** (built-in image tool) | macOS 26.6 | — | Shrank 5 screenshots to small JPEGs so `overview.html` can embed them and stay self-contained (618 KB) | — | Medium: a substitute for ImageMagick (#8). |
| 6 | **Remotion's bundled FFmpeg/ffprobe** (`npx remotion ffprobe / ffmpeg`) | ships with Remotion 4.0.548 | — | Checked the MP4 (h264, 1920×1080, 30 fps, 72.0 s) and pulled frames to review | — | Medium: a substitute for a system FFmpeg (#7). |
| 7 | **FFmpeg** (system install) | — | **Investigated, not used**: not installed (`which ffmpeg` found nothing). I chose not to install it because Remotion ships its own. | — | — | n/a |
| 8 | **ImageMagick** (`magick` / `montage`) | — | **Investigated, not used**: not installed; used `sips` and an HTML contact sheet screenshotted in Chrome instead. | — | — | n/a |
| 9 | **Claude in Chrome** (browser extension that lets Claude drive my real Chrome) | — | **Investigated, not used**: the extension isn't connected in this session, so I used headless Chrome through Playwright (#1). That also kept my own browser sessions out of it. | — | — | n/a |

## Safety notes

- **No changes to the StageCall app or its GitHub repository.** Tests ran on the live site with the app's two **fictional** sample accounts, and every run undid what it did (cancelled the booking, withdrew the application).
- The before/after test (Test 3) ran on **local copies** on `localhost`, never on the live site.
- The demo password was read from the macOS Keychain at run time and is not written in any file. The screenshots show only `@example.com` sample emails.
- I checked the package for secrets before sharing it (no passwords, keys or tokens). `node_modules` folders are excluded.
