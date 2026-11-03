# PROGRESS.md

## Current state
- Next.js 15 + React 19 app serving a Framer snapshot via `beforeFiles` rewrites; 18 routes under `public/`.
- Git initialized (`main`), committed as `f2a1a18`, force-pushed to `github.com/KhalidMohammedAwol/KhalidProduction.git`.
- Page-transition (swipe/wipe) animation restored and working.

## Recent decisions
- Root cause of missing transition: a static-export click interceptor (capture-phase listener calling `location.assign()`) forced full page reloads before Framer's SPA handler ran.
- Fix: removed that interceptor `<script>` from all 18 `public/**/index.html` files and normalized internal nav hrefs to `./route` (trailing slashes stripped, bare links prefixed with `./`).

## Blockers
- Stale remote branch `selected-work-content` still on origin; deletion not yet decided.

## Next task
- Next feature request from user.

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
