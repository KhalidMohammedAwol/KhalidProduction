# PROGRESS.md

## Current state
- The Framer snapshot has been migrated to editable Next.js 15 + React 19 App Router pages on the `migration` branch.
- Original migration is committed as `0f825ee` and pushed to `origin/migration`. The follow-up parity fixes below are now complete and verified.
- All 18 canonical routes render from typed JSON content and shared React components.
- Framer HTML, runtimes, editor code, CMS modules and service-worker asset mappings have been removed; local images and fonts remain.
- The update tool now reads route attribution from `lib/asset-usage.json`.
- The page wipe, responsive navigation, parallax, reveals and reduced-motion behavior are implemented without the Framer runtime.
- Project detail galleries now repeat the five-image layout four times, producing 20 images per work page while preserving each section's sticky/stacked behavior.
- Each project gallery image is now a button that opens a fullscreen lightbox with close, previous, next, Escape and arrow-key controls; the original gallery layout remains unchanged.
- `/update-tool` is now a React content editor: it lists authored JSON content by page/section, edits text fields with per-placement overrides or shared-source edits, and edits each project gallery's 20 independent image slots via immutable uploads. Legacy global image replacement and in-app rebuilds are retired.
- Editor writes are revision-checked, journaled, and disabled outside local development; per-placement image resolution and hardcoded UI copy extraction (`content/ui.json`) are wired into public rendering.
- Automated verification covers all 18 routes in desktop and phone projects, plus navigation history, mobile-menu focus handling, accordions, work previews, the image API and worker retirement.
- The local React development server is available at `http://localhost:3000`; the image update tool is at `/update-tool`.

## Original migration verification
- `npm run lint` — passed.
- `npm run build` — passed; all canonical routes generated.
- `npm run test:e2e` — 50/50 passed.
- Runtime sweeps at 390, 810, 1200 and 1440 px — no browser errors, broken images, horizontal overflow, failed requests or Framer runtime/editor/CMS requests.

## Parity follow-up verification
- `npx tsc --noEmit` — passed.
- `npm run lint` — passed.
- Combined migration verification suite — 97 passed, 3 skipped (phone-only skips for pointer-hover behaviors).
- Lightbox regression run — 101 passed, 3 skipped across the complete migration verification directory.
- Focused suites added for home sections, hover canvas, parallax/project motion, plus earlier home-parity, page-transition and project-gallery suites.

## Blockers
- None for the React migration.

## Next task
- Commit the verified parity fixes, then review for merge or deployment.

## Rebrand reference (old → new)

### Brand
- Wordmark (nav only): `Cole Navarro` → `College Productions`

### Navigation
- Removed `Latest work` item (nav + homepage)
- `Journal` → `Services`

### Work pages (slugs and headings)
- `Red Room` → `Videos` — `/work/red-room` → `/work/videos`
- `Neutral Ground` → `Weddings` — `/work/neutral-ground` → `/work/weddings`
- `Bare Skin` → `Portraits` — `/work/bare-skin` → `/work/portraits`
- `Winter Concrete` → `Events` — `/work/winter-concrete` → `/work/events`
- Untouched: `Indoor Season` (`/work/indoor-season`), `Lifeguard Blue` (`/work/lifeguard-blue`)

### Homepage services section
- `From the journal` → `Services`
- Removed clients table
- Five service cards: Wedding videography, Cinematic videos, Portraits, Graduations & events coverage, Branding for small businesses, Creative photo sessions

## Framer parity corrections — 2026-11-03

Compared authored components with original export commit `4452ab5` rather than relying on migration smoke tests or task prose.

- Replaced the colored transition overlay with the source native View Transition: outgoing snapshot beneath a 410-degree incoming gradient mask, 30% softness, 0.8s source easing. History, rapid navigation and reduced-motion handling included.
- Restored all six project galleries: right image sticky at 64px alongside two scrolling left images, full-width first/last images, 4px gaps, source gutters and intrinsic phone ratios. The original HTML overrides task071's incorrect “sticky left” description.
- Restored project hero/story typography and spacing; removed the invented client heading. Geometry matched recovered source within 1px at 390, 809, 810, 1199, 1200 and 1440px.
- Restored home card captions inside images with sticky scroll behavior, source grid spans and dimensions, hero/intro geometry, scroll-driven marquee and compact all-projects strip.
- Added focused regression specs for transitions, homepage and galleries: combined desktop/phone run passed 34/34. TypeScript, targeted ESLint and whitespace checks passed. Tests used the existing development server; no production build was run for this follow-up.

Remaining parity work: services/closing sections, all-projects hover canvas (existing collage remains), shared image parallax and project hero animation timing/next-project styling. These corrections do not establish whole-site pixel or motion parity. Real-device testing and a full transition filmstrip comparison were not performed.

## Follow-up parity work: completed

The scoped work below was implemented and verified on 2026-11-03. It is kept
for reference; it is no longer pending work. The combined browser suite now
passes 97 tests with 3 deliberate phone-only skips.

### Preserve the current baseline

- Start with `git status --short` and `git diff --stat`. The parity changes above include uncommitted edits and new files; do not reset, overwrite, or restore them from `origin/migration`. Preserve the new CSS module and regression specs as well as tracked files.
- Original reference: commit `4452ab5`, especially `public/index.html`, the relevant `public/work/<slug>/index.html`, and their referenced bundles. Read with `git show 4452ab5:<path>` into a temporary reference directory; never restore the exported HTML or runtime into the application.
- Read `migration/verification/home-parity.md` for measured homepage values. The earlier migration task packets are pointers, not authoritative implementation evidence: task071 incorrectly says the gallery's sticky image is on the left. Original HTML shows it on the right.
- Keep the corrected native page wipe (410-degree mask, 30% soft edge, 0.8 seconds), gallery right-image pin at64px, 4px image gaps, mobile ratios, home card overlay captions/sticky behavior, grid spans, hero/intro geometry, compact projects strip and scroll-driven marquee.
- Preserve current content records, College Productions branding, Services navigation, renamed routes, image filenames, alt text, SEO and update-tool attribution. Do not derive service counts from the inconsistent prose above; use `content/home.json` and the rebranded source records.
- Change one area at a time. Prefer section-scoped CSS; avoid broad edits to shared typography, `.content-pad`, `Reveal`, or global overflow rules. An ancestor transform or `overflow: hidden/auto` can break sticky positioning. If agents work concurrently, assign one owner to `styles/globals.css` or use separate CSS modules.

### 1. Homepage services layout and row behavior

Files: `components/sections/home/HomeServices.tsx`, its `.services*` / `.service-row*` rules in `styles/globals.css`; content stays in `content/home.json`. Reference packets: tasks053 and061.

Known mismatch: original heading and intro are stacked; migration places them in two columns. Source section padding is48px24px96px desktop,40px20px64px tablet,32px16px64px phone; the migrated section starts at145px desktop /90px phone. Verify the correct source wrapper before applying these values so parent and child padding do not accumulate.

Implementation: recover row column widths, text sizes, separators, responsive visibility and image/scrim/disc hover states from source; adjust this section only. Keep existing service text, order, dates and destinations. Make the whole row a link, expose equivalent focus feedback, and gate pointer-only hover movement on hover-capable devices. Do not reintroduce the removed client table.

Acceptance: compare section top/bottom, heading wraps and row geometry at390/810/1200/1440px; inspect long service titles, keyboard focus, touch and reduced motion. Add targeted assertions for meaningful layout/interaction failures, then rerun the existing homepage spec.

### 2. Closing booking section

Files: `components/sections/home/ClosingCta.tsx` and `.closing-cta*` styles. Reference packet: task062 and original homepage section.

The section has not yet had a complete source comparison; exact remaining deltas must be measured. Recover heading size/wrap/line-height, vertical space, booking action, bottom place/mark arrangement and source reveal/hover settings for all breakpoints. Implement locally without changing the shared Button or Reveal defaults just to fit this section. Preserve its current booking destination and content.

Acceptance: source/current screenshots at desktop, tablet and phone, including the boundary with the footer; no clipped text, overflow or shifted adjacent sections. Verify keyboard activation and reduced-motion readability.

### 3. All-projects hover canvas

Files: `components/sections/home/AllProjectsBand.tsx`, scoped `.all-projects*` styles, and a small client-only canvas component/helper if needed. Reference packets: tasks047,048 and060.

The compact strip geometry is already corrected: heights128/112/96px with horizontal margins24/20/16px. Preserve these and the restored responsive title/count/disc visibility. Only replace the migrated decorative collage with the original canvas image shuffle.

Implementation: verify source cover crop and canvas placement; prepare images only in the browser, preload near the viewport (source rootMargin600px, concurrency3), use90ms cadence and DPR cap1.5, debounce resize200ms, and shuffle without an immediate repeat across cycles. Start on hover or keyboard focus, pause on exit/blur, and show one stable frame for reduced motion. Include ImageBitmap fallback and clean up decoded resources, observers, timers and animation frames. Keep the canvas decorative/aria-hidden and the enclosing link usable even if images fail. Do not install a new package for this.

Acceptance: strip dimensions stay unchanged, keyboard and pointer activate the same preview, no work continues after unmount/exit, image failures do not block navigation, and reduced motion stays stable. Add a focused behavioral test; rerun homepage and transition specs.

### 4. Shared image parallax

Files: `components/motion/ImageParallax.tsx` and its explicitly reviewed call sites. Reference packet: task043. This is the broadest regression risk; implement after section-local fixes.

Current component only translates vertically from `-amount%` to `+amount%` with fixed overscan. It does not reproduce the source axis/calculation model. Source hero settings are Y25/X1; home portrait uses horizontalX30 desktop andX10 at smaller widths. Confirm source parameters for each caller rather than replacing every existing amount with one default.

Implementation: first enumerate callers with `rg`. Add explicit horizontal/vertical controls while retaining compatibility until callers are migrated individually. Reproduce source normalized viewport-center progress, pixel/percentage conversion, clamping and adequate crop overscan from the recovered bundle. Re-measure on viewport/element changes. Use motion values or direct transforms, not per-frame React state. Reduced motion keeps a stationary image with the intended crop. Avoid transforming any ancestor responsible for sticky layout.

Acceptance: inspect top/middle/bottom scroll positions for each changed caller at desktop/tablet/phone, with no exposed image edges or layout movement. Verify resize, route cleanup and reduced motion. Rerun home, gallery and transition regressions, plus focused checks for any additional pages whose callers changed.

### 5. Project hero appearance timing and next-project band

Files: `components/sections/project/ProjectHero.tsx`, `NextProject.tsx`, `Project.module.css`, and section-specific motion settings. Reference packets: tasks069 and054.

Hero geometry is already matched within1px at six widths. Recover source title/category/metadata reveal delays, duration/easing and parallax settings; adjust only the timing/props needed, preserving the current100vh hero and responsive typography. Extend Reveal with optional per-instance parameters only if required; preserve defaults for other consumers.

The next-project band still requires a source styling comparison. Measure its image crop, scrim, title/meta, disc/arrow placement, dimensions and hover behavior at each breakpoint. Preserve the actual supplied next/previous label and destination; do not invent a second direction or reorder project records.

Acceptance: all six project pages keep the current hero/story/gallery geometry and sticky pin/release behavior. Check the band link target, phone wrapping, keyboard feedback and reduced motion. Add targeted checks for changed band behavior and rerun the gallery suite.

### Verification and completion order

1. Before editing, run the current focused suite against the existing development server to establish the baseline: `npx playwright test migration/verification/home-parity.spec.ts migration/verification/project-gallery.spec.ts migration/verification/page-transition.spec.ts --output=/tmp/parity-followup-baseline`. Current recorded result:34/34 passed. If no server is running, start `npm run dev`; the Playwright config otherwise attempts to use a production server. Give concurrent runs different output directories.
2. Implement services, closing, hover canvas, parallax, then project motion/band as separate reviewable changes. Record exact source evidence and unresolved questions after each. Do not change tests merely to accept a new visual mismatch.
3. Use screenshots at390/810/1200/1440px and boundary checks at809/810 and1199/1200 where responsive rules change. Capture equivalent scroll positions with fonts/images loaded. Static exported HTML can validate geometry, but cannot establish hydrated animation parity.
4. Run targeted ESLint for modified TS/TSX, `npx tsc --noEmit`, `git diff --check`, and affected regression specs. Run the combined three-spec suite after shared motion/styles change. A full production build is a separate release check, not a replacement for visual testing; do not run one concurrently with a dev server sharing `.next`.
5. Remaining verification gaps: compare the page wipe in a frame-by-frame capture against the original animated source where available, and test scrolling/touch on real phone hardware. Browser emulation is not hardware validation. Unsupported View Transition browsers should retain usable navigation.
6. Temporary evidence under `/tmp/home-parity` and `/tmp/project-parity` may disappear. Keep durable measurement summaries and reproduction instructions in `migration/verification/`; do not treat temporary captures as permanent baselines. Update this file with actual results and remaining limitations before marking parity complete.

## Bunny Stream integration — implemented (disabled by default)

The B0–B5 implementation packets are complete and type/lint clean. The
collection is disabled in `content/videos.json`, so every existing route keeps
its current behavior until real Bunny assets are supplied.

Delivered: `content/video-types.ts`, `content/videos.json`, `lib/video-content.ts`,
`lib/bunny-stream.ts`, the `components/video/*` preview/player/policy/hero
components, `components/sections/video/VideosPage.tsx`, the `/work/videos`
branch in `app/(site)/work/[slug]/page.tsx`, and regression coverage in
`migration/verification/bunny-stream.spec.ts` / `bunny-stream.md`.

Live acceptance still requires the owner's Bunny library/video IDs, verified
preview assets and an optional short hero reel. See
[integration guide](docs/bunny-stream-guide.md) and
[asset inventory](plans/bunny-stream-assets.md). The shared photo gallery was
not repurposed for video playback.

## Bunny film lightbox — implemented

Film cards on `/work/videos` now open a fullscreen viewer instead of swapping
the card for an inline player. The viewer autoplays the selected Bunny film and
provides close, previous, next, Escape, and arrow-key navigation, matching the
photo lightbox. Featured-film autoplay at the top of the page is unchanged.

Delivered: `components/video/VideoLightbox.tsx` and its CSS module, updated
`components/sections/video/VideosPage.tsx`, and updated Playwright coverage in
`migration/verification/bunny-stream.spec.ts` /
`migration/verification/project-lightbox.spec.ts`. Verified with `npx tsc
--noEmit`, `npm run lint`, and the Bunny + project-lightbox Playwright specs.

### Photoshoot sections in the update tool

- Added **Add photoshoot section** to photo projects (including Weddings) and gallery pages. Users name the section and add photos to it from uploads or the library; titles remain editable with the existing text editor.
- Named sections render after existing photos with the existing gallery layouts and lightbox. Empty sections stay hidden. No photoshoots were added to authored content.
- Verification: TypeScript, targeted ESLint, and `node scripts/editor/test-sections.mjs` passed. The disposable browser/API test covers creation, assignment, invalid input and section ownership, stale revisions, 1–6-photo layouts, lightbox, phone width, title editing, standalone galleries, and removal.

### Photoshoot upload and five-photo layout follow-up

- Added multi-file uploads with a visible file order and upload progress. Photos are assigned to the selected section in that order; each consecutive five repeats the existing gallery arrangement.
- Removed alternate partial-group arrangements: photos now fill the same five positions as they are added, with photo 4 sticky on desktop and tablet. Phone galleries retain their existing stacked behavior. The editor labels each photo's group and placement.
- Verification passed: TypeScript, targeted ESLint, and the disposable browser/API suite, including ordered ten-photo uploads and physical sticky pin/release in both resulting five-photo groups. Authored content and uploads were unchanged by testing.

### Section removal and continuous galleries

- Added **Remove section** to named sections in the update tool. Removal deletes that section's placements, keeps uploaded assets, and reindexes later sections' text overrides. Existing revision checking and backups apply.
- Removed public section headings and their spacing. Section names are now editor-only; photos continue with the existing 4px gaps and five-photo sticky layout.
- Verification passed: TypeScript, targeted ESLint, and the disposable browser/API suite, including removal of empty/populated sections, cross-page and stale-write rejection, preservation of later title overrides and media assets, and the 4px section boundary without headings.

### Cover editing and individual photo removal

- Added a dedicated Cover photo control for projects and gallery pages, with uploads, library selection, and crop placement. Saves update the canonical cover used by Home/Work cards, category previews, and photo page headers.
- Every gallery photo now has **Remove photo**, including original project slots. Uploads and covers remain available; intentionally emptied galleries no longer fall back to template images.
- Verification passed: TypeScript, targeted ESLint, and `node scripts/editor/test-covers.mjs`. Disposable browser/API checks cover upload/library selection, cover rendering on Home/Work/photo headers, crop persistence, stale writes, original-slot removal, retained covers/assets, and empty project/gallery persistence.

### Next-project navigation scroll reset

- Reproduced Weddings → Portraits opening at scrollY 13,996 after navigating from the bottom of Weddings.
- Fresh internal page navigation now resets the browser scroll and Lenis momentum when the destination commits, before the incoming view-transition snapshot. Browser history and hash navigation retain their existing handling.
- Added a regression for bottom-of-page next-project navigation with wheel momentum, reduced motion, and unavailable View Transition API on desktop and phone.
