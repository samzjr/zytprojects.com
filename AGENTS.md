<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# zytprojects.com: rules for every AI tool (Cursor, Claude Code, others)

The site started as a pixel-exact rebuild of the Cargo site (https://zytprojects.com,
still live until DNS moves to Vercel). **That phase is over: the owner is now
redesigning.** Don't "fix" things back to Cargo. Cargo only matters for copy.

## The one project folder

- Work only in `~/Projects/zytprojects`. Any other copy (for example under
  `~/.gemini/antigravity/`) is stale. Never edit or run it.
- `npm run dev` serves http://localhost:3000. In development, a small badge in the
  bottom-right corner shows `~/Projects/zytprojects`. If it's missing, you're
  looking at the wrong server.

## Working with the owner (keep it cheap)

- Make the requested change, run `npm run build`, and stop. Only do browser
  measuring/screenshots when the owner asks or when a bug can't be found from code.
- Batch related edits. Don't re-read files you just wrote.
- The owner also edits in Cursor: read a file before editing it and keep their changes.
- **Never rewrite, paraphrase or reorder the project copy** (keep the owner's spelling,
  e.g. "curiousity", "enviornment", "Humidifer").
- Desktop first. Phone layout is out of scope unless the owner asks for it.

## Current design (what exists)

- Homepage `src/app/(work)/page.tsx` + `src/styles/home.css`: logo top-left,
  resume/about top-right (`src/components/WorkHeader.tsx`), two-column project cards,
  frosted floating bar Selected / Archive (`FloatingBar.tsx`, shared via
  `src/app/(work)/layout.tsx` so its indicator slides between tabs).
- Intro animation on first open / homepage reload: `IntroOverlay.tsx` + `src/styles/intro.css`
  (timings documented at the top of the CSS).
- Project pages `src/app/{somna,shift,pocketto,cnc-wallet}/page.tsx`:
  - Homepage header + floating bar **Overview / Behind the scenes**
    (`ProjectViews.tsx`, `#process` in the URL opens the process view).
  - Title above the hero (`ProjectHero.tsx`), synopsis/credits below (`.project-info`).
  - Type and edges match the homepage via `src/styles/project.css` (Helvetica Neue,
    15px body, 24px headings, 8px page margin, square-cornered media).
  - Content is built from Cargo-style blocks in `src/components/cargo/`
    (Row/Col 12-col grid, Media, Gallery, Justify, Grid, Slideshow, Lines). Spacing between
    sections is `<Lines n>` (empty lines).
  - **Somna is the reference page** for the redesign: content runs to the 8px border
    (no empty spacer columns), and the renders use `MediaStack.tsx` (pinned, centered,
    switches image with a short crossfade at scroll thresholds; knobs at the top of
    the file). Shift, Pocketto and CNC Wallet haven't had these Somna tweaks yet.
- Videos: `cargo/AutoplayVideo.tsx` plays muted when in view, pauses when out, restarts
  play-once videos. Use H.264 MP4 (iPhone HEVC .mov won't play in Firefox/Windows):
  `ffmpeg -i in.mov -an -c:v libx264 -crf 23 -pix_fmt yuv420p -movflags +faststart out.mp4`.
- `scripts/cargo-to-page.mjs` regenerates a page from Cargo. **Don't run it on the
  four project pages** - it would wipe the redesign.

## Checking your work

- Run `npm run build` before committing. Vercel runs the same build.

## Git and deploys

- Pushing to `main` deploys to https://zytprojects-com.vercel.app in ~2–3 minutes.
- Commit after each finished page, with a message that says which page.
- Only one AI tool edits the project at a time. Before starting, check
  `git status` for uncommitted work from another tool and don't overwrite it.
