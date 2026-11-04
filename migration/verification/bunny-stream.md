# Bunny Stream integration verification

Status: **code-complete with a sample collection enabled**. `content/videos.json`
now contains the owner's sample films, so `/work/videos` renders the Bunny
experience while other routes keep their existing behavior.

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
- `components/video/VideoLightbox.tsx` — fullscreen player with close,
  previous, next, Escape, and arrow-key navigation.
- `components/video/HeroVideo.tsx` — optional homepage loop with a labeled
  Pause/Play control and autoplay-denied fallback.
- `components/sections/video/VideosPage.tsx` — featured film at top, preview
  cards below that open the fullscreen lightbox, capped previews, and
  next-project link.
- `app/(site)/work/[slug]/page.tsx` — branches only for `/work/videos` when a
  validated enabled collection exists.

## Automated coverage

`bunny-stream.spec.ts` asserts the enabled/disabled route behavior, that film
cards open the fullscreen player with next and previous controls, that other
project routes are untouched, and that the homepage keeps its photo hero. These
run as part of the existing Playwright suite.

## Live acceptance (requires real assets)

1. Follow `docs/bunny-stream-guide.md` to create the library and upload films.
2. Fill `plans/bunny-stream-assets.md` and the two JSON files
   (`content/videos.json`, optional `content/home.json`), then set `enabled`.
3. Restart/rebuild and manually verify on real hardware:
   - Featured film: poster first, muted autoplay attempt, controls reachable,
     sound opt-in works.
   - Other films: moving posters appear near the viewport (max two) and pause
     offscreen/on tab hide; clicking opens the fullscreen player. Previews fall
     back to posters on 404/decode failure.
   - Switching films in the lightbox remounts the player cleanly with no
     lingering audio.
   - Reduced motion / data saving shows posters and requires user activation.
   - Homepage loop: no layout shift, Pause/Play is keyboard operable, autoplay
     denial and decode failure keep the poster.

These live checks require the owner's Bunny account and are intentionally not
covered by the mocked suite. Mocked or disabled-config results do not prove
production streaming.
