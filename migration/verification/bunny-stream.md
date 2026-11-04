# Bunny Stream integration verification

Status: **code-complete, not production-verified**. The site ships with the
Bunny collection disabled (`content/videos.json` has `enabled: false`), so every
existing route behaves exactly as before until the owner supplies real assets.

## What was implemented

- `content/video-types.ts` — `Film`, `VideoCollection`, `HeroLoop` contracts.
- `content/videos.json` — disabled-by-default collection placeholder.
- `lib/video-content.ts` — runtime validation with safe disable-on-invalid
  behavior, `isEnabledCollection`, `getFeaturedFilm`, `getRemainingFilms`.
- `lib/bunny-stream.ts` — central Bunny iframe URL builder with explicit
  autoplay/muted/preload/playsinline modes.
- `components/video/useVideoPolicy.ts` — hydration-safe reduced-motion,
  data-saving, and visibility policy.
- `components/video/VideoPreview.tsx` — single-button moving poster previews
  (muted, looping, paused offscreen, poster fallback on error).
- `components/video/BunnyPlayer.tsx` / `player-api.ts` — Bunny player.js
  adapter with lazy loading, readiness/play events, 10s timeout, Retry, and
  cleanup.
- `components/video/HeroVideo.tsx` — optional homepage loop with a labeled
  Pause/Play control and autoplay-denied fallback.
- `components/sections/video/VideosPage.tsx` — featured film at top, preview
  cards below, at-most-one full player, capped previews, and next-project link.
- `app/(site)/work/[slug]/page.tsx` — branches only for `/work/videos` when a
  validated enabled collection exists.

## Automated coverage

`bunny-stream.spec.ts` currently asserts the disabled-config fallbacks: the
Videos route still renders its 20-image photography gallery with no iframe,
other project routes are untouched, and the homepage keeps its photo hero with
no video element. These run as part of the existing Playwright suite.

## Live acceptance (requires real assets)

1. Follow `docs/bunny-stream-guide.md` to create the library and upload films.
2. Fill `plans/bunny-stream-assets.md` and the two JSON files
   (`content/videos.json`, optional `content/home.json`), then set `enabled`.
3. Restart/rebuild and manually verify on real hardware:
   - Featured film: poster first, muted autoplay attempt, controls reachable,
     sound opt-in works.
   - Other films: still posters until click; moving previews appear near the
     viewport (max two), pause offscreen/on tab hide, and fall back to posters
     on 404/decode failure.
   - Switching films leaves at most one full player and no lingering audio.
   - Reduced motion / data saving shows posters and requires user activation.
   - Homepage loop: no layout shift, Pause/Play is keyboard operable, autoplay
     denial and decode failure keep the poster.

These live checks require the owner's Bunny account and are intentionally not
covered by the mocked suite. Mocked or disabled-config results do not prove
production streaming.
