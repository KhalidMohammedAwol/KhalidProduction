# PROGRESS.md

## Current state
- The Framer snapshot has been migrated to editable Next.js 15 + React 19 App Router pages on the `migration` branch.
- Migration is committed as `0f825ee` and pushed to `origin/migration`; the working tree is clean.
- All 18 canonical routes render from typed JSON content and shared React components.
- Framer HTML, runtimes, editor code, CMS modules and service-worker asset mappings have been removed; local images and fonts remain.
- The update tool now reads route attribution from `lib/asset-usage.json`.
- The page wipe, responsive navigation, parallax, reveals and reduced-motion behavior are implemented without the Framer runtime.
- Automated verification covers all 18 routes in desktop and phone projects, plus navigation history, mobile-menu focus handling, accordions, work previews, the image API and worker retirement.
- The local React development server is available at `http://localhost:3000`; the image update tool is at `/update-tool`.

## Verification
- `npm run lint` — passed.
- `npm run build` — passed; all canonical routes generated.
- `npm run test:e2e` — 50/50 passed.
- Runtime sweeps at 390, 810, 1200 and 1440 px — no browser errors, broken images, horizontal overflow, failed requests or Framer runtime/editor/CMS requests.

## Blockers
- None for the React migration.

## Next task
- Review the `migration` branch, then merge or deploy when ready.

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
