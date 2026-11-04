# Bunny Stream implementation plan

Status: planning only; no application changes or Bunny configuration performed.
Scope: `/work/videos` and optional homepage hero video. `/work/weddings` remains unchanged unless the user explicitly expands scope. Wedding films are the content of Videos, not a reason to rename routes.

## Product behavior and decisions

- Opening Videos shows the featured film immediately with its poster while the player initializes. Attempt muted inline autoplay for this film only. Keep controls and an obvious way to enable sound. If autoplay is blocked, show a working Play action; never promise automatic sound.
- Remaining films show posters immediately as they approach the viewport, then small moving previews. Full films start only after activation. Selecting another film stops/unmounts the previous full-film player; at most one full film exists in a playing state.
- Render the featured film once, above the collection; exclude it from the remaining cards. Play other films inline in their own cards without changing card dimensions. Preserve reading/scroll position; no modal is needed.
- Homepage: optional separate short silent loop, covering the existing hero media box. Keep the present headline, container geometry and fallback image. Add a visible, keyboard-operable Pause/Play control. Do not fetch the full wedding film as a decorative background.
- Under reduced motion or detected data-saving preference, retain still posters and require user activation for video/preview motion. An explicit click can always start a full film. Unknown network capability is not evidence of a fast connection.
- Preloading means prioritizing the featured film and nearby lightweight assets, not downloading every film. Posters remain useful throughout loading and failures. Zero buffering cannot be guaranteed.

## Verified provider capabilities and source links

Checked against official documentation on 2026-11-03; recheck before execution if provider behavior changes.

1. [Bunny embedding](https://bunny.net/docs/stream/embedding): current iframe origin is `https://player.mediadelivery.net`; URL shape `/embed/{libraryId}/{videoId}`. Supports per-embed autoplay, muted, preload, loop and inline-playback settings. Use explicit flags rather than library defaults. Browser policy can prevent autoplay.
2. [Bunny storage structure](https://bunny.net/docs/stream/storage-structure): exposes static thumbnail files, `preview.webp`, `preview.gif`, `preview_hq.webm`, `preview_hq.mp4`, HLS playlists and resolution-specific MP4 outputs. Use the actual library CDN hostname; do not invent one from the library ID. Verify each chosen asset exists after processing.
3. [Bunny playback API](https://bunny.net/docs/stream/playback-api): player.js provides readiness/playback events and play, pause, mute and unmute methods. Integrate through this supported adapter, not iframe DOM access or guessed postMessage messages.
4. [Bunny MP4 fallback](https://bunny.net/docs/stream/mp4-downloads): consult output availability/settings before choosing an MP4 for the hero. Do not assume every uploaded video has every MP4 rendition.

The budgets, component boundaries and scheduling rules below are application design decisions, not Bunny guarantees.

## Architecture to implement

Full films: Bunny's iframe player with adaptive playback and its accessible native controls. Avoid introducing a second HLS player/library in phase one. No ReactPlayer or hls.js dependency is needed for iframe playback.

Moving thumbnails: prefer verified `preview_hq.mp4`/WebM in a small native `<video muted loop playsInline>` so visibility and pause can be controlled. Supply a still poster. Use animated WebP only when it is smaller and acceptable; an animated image cannot be paused like video, so replace it with the still image when motion is disabled/offscreen. Do not treat a GIF as the homepage video. No GIF conversion pipeline is required.

Hero: native `<video>` playing a separately prepared, short compressed reel delivered from Bunny. `object-fit: cover` is appropriate here; full-film playback should retain its natural aspect ratio and visible controls. Use a verified MP4 output, optionally WebM first. No full-length original uploads in hero sources.

Content stays static/typed in the repo. There is no browser request to the Bunny management API and no upload/admin interface in this phase. Library/video identifiers and public delivery hostnames are not secrets; API keys and signing keys are secrets.

### Proposed contracts (freeze these in task B1)

Add `content/video-types.ts`, keeping existing `ProjectRecord.gallery: Asset[]` intact:

```ts
import type { Asset } from './types';

export interface Film {
  id: string;                    // stable local key
  videoId: string;               // Bunny GUID
  title: string;
  description?: string;
  durationSeconds: number;
  width: number;
  height: number;
  poster: Asset;                 // exact thumbnail URL + local fallback if available
  preview?: {
    mp4?: string;                // verified small preview, never full film
    webm?: string;
    animatedWebp?: string;
  };
}

export interface VideoCollection {
  enabled: boolean;
  libraryId: string;
  deliveryOrigin: string;        // https://actual-host, no trailing path
  featuredId: string;
  films: Film[];
}

export interface HeroLoop {
  enabled: boolean;
  mp4: string;
  webm?: string;
  poster: Asset;
  width: number;
  height: number;
}
```

Store collection in `content/videos.json`, hero optional settings in `content/home.json` (`hero.video?: HeroLoop`). Keep `hero.image` as the existing safe fallback. B1 owns the small type-only import into `content/types.ts`.

`lib/video-content.ts` performs runtime validation (existing `as Type` casts are insufficient): enabled configuration requires valid IDs, unique film keys, a resolvable featuredId, positive dimensions/durations and HTTPS media URLs from the configured delivery origin. Local poster paths are allowed. Disable incomplete config safely; report actionable validation failures to developers without logging secrets. Never substitute fake IDs into production URLs. Disabled config accepts empty film data so code can land before uploads exist.

`lib/bunny-stream.ts` builds encoded iframe URLs from validated inputs and explicit modes:

- Automatic featured: `autoplay=true&muted=true&preload=true&loop=false&playsinline=true`.
- User-selected: autoplay attempt after activation, initially muted for reliable cross-browser behavior; built-in controls let the viewer enable sound. Never silently assume the original click still grants activation after asynchronous iframe creation.
- Reduced-motion/data-saving initial state: no player until click, not a hidden preloading iframe.

Do not add an API route unless actual library security requires signed playback. If tokens are enabled, add a separately reviewed server-only signing task using current Bunny docs, short-lived URLs generated at request time, input allowlists and explicit expiration/cache handling. Do not disable security to make a test pass or serialize expiring tokens into static JSON/build output.

## Loading and playback rules

| Resource | When it loads | Behavior |
| --- | --- | --- |
| Featured poster | Server-rendered/eager on Videos | Reserve aspect ratio, show before JS |
| Featured full player | Immediately after mount/policy resolution on Videos | Eager iframe, preload on, muted autoplay attempt |
| Other film posters | Near viewport | Browser lazy loading with stable dimensions |
| Other moving previews | Start fetching within ~400px; play only visibly intersecting | Cap concurrent preview playback at two; pause offscreen |
| Other full films | Only after explicit activation | No iframe, manifest or segment downloads beforehand |
| Homepage hero poster | Eager within existing hero box | Keep visible until video has playable data |
| Homepage short loop | After client checks allow motion/data use | Pause offscreen, in background tab, or by user |

- Add route-scoped preconnect hints for the actual player/CDN origins; avoid globally warming them on unrelated pages. Preconnect is not film download.
- Navigation prefetch does not guarantee video bytes are buffered. Do not promise that Next Link prefetch preloads the wedding film.
- Preview assets may preload before visibility, but must not compete with the initial featured player/poster. Defer preview warm-up until featured initialization settles or initial page work is idle; do not depend solely on requestIdleCallback without a fallback.
- Native `preload` is a hint, not a reliable byte limit. Use physically short preview/reel files and monitor transfer size. Do not mount many full players with `preload=false` and call that lazy loading.
- Selecting a card first clears the prior player, then mounts the new one. Preserve inactive posters. On tab hide, pause; on return do not override manual pause or unexpectedly resume sound. On route departure, cleanup/unmount immediately.
- Suggested preparation targets: 3–6 second previews, aim <=500KB each; 6–12 second homepage reel, aim <=3MB. These are goals to measure, not guaranteed Bunny outputs. If generated previews exceed budget, prepare smaller assets or keep static posters until suitable files exist.
- Handle preview 404/decode failure with a still image, without repeated retries. Player failure/timeout shows Retry and retains title/poster. iframe `load` does not prove media readiness; use player events. Keep provider controls reachable when parent-side readiness fails.

## Execution packets for smaller agents

Each packet reads AGENTS.md, this plan and only its named files/dependencies. Deliver a small diff, test evidence and limitations; do not commit other agents' edits. No agents should reinterpret the product decisions or silently expand scope.

### B0 — Asset/configuration inventory (low effort; no application edits)

Inputs: Bunny dashboard data supplied by owner; `content/projects/videos.json`, `content/home.json`.
Output: `plans/bunny-stream-assets.md` inventory with library ID, exact delivery origin, film IDs/titles/order, featured selection, dimensions, duration, poster URLs, preview URLs/bytes, processing status and hero reel URL/bytes. Record public-vs-signed playback and domain restrictions; never include keys.

Needed before live acceptance: actual library/video IDs, completed encodes, chosen featured film, approved poster/title copy, and hero reel. Upload via Bunny dashboard initially. Check development, preview and production domains work with existing security settings. If data is missing, mark it missing and continue development against deterministic fixtures; do not invent assets or claim live validation.

### B1 — Content contracts and URL utilities (medium; depends on B0 for live values)

Own: `content/video-types.ts`, `content/videos.json`, `lib/video-content.ts`, `lib/bunny-stream.ts`, minimal `content/types.ts` hero extension, utility tests in `migration/verification/bunny-config.spec.ts`.

Implement contracts above and safe disabled config. Centralize URL construction. No components, route changes, globals or package installs. Tests: invalid IDs/origins, duplicate IDs, missing featured record, disabled config, optional preview, URL parameters and no accidental secrets. Hand off exact exported names and interfaces to B2/B3/B4 before they start.

### B2 — Preview component and motion policy (medium; depends on B1)

Own: `components/video/VideoPreview.tsx`, `components/video/useVideoPolicy.ts`, `components/video/VideoPreview.module.css`.

Public props: `film`, `motionEnabled`, `active` (parent grants one of two playback slots), `onActivate`. Render a semantic button with title/play affordance; do not nest a video control or another button inside it. Preview video is decorative and has no audio/controls. Use intersection observers to warm/load and parent scheduling to limit active previews. Policy hook listens to reduced-motion changes, visibility and available save-data signals; hydration begins with posters and no unapproved media sources.

Do not attach full-film iframe URLs here. Static and animated preview must occupy exactly the same rectangle. Cleanup observers/listeners and stop resource activity on unmount. Test fallback, visibility, keyboard activation and reduced motion using fixtures.

### B3 — Full-film player adapter (high; depends on B1)

Own: `components/video/BunnyPlayer.tsx`, `components/video/player-api.ts`, `components/video/BunnyPlayer.module.css`, focused player tests.

Public props: `film`, `libraryId`, `autoplay`, `onPlaying`, `onError`; expose a narrowly typed pause capability if parent needs it. Render a titled iframe with autoplay/fullscreen/picture-in-picture permissions and origin-preserving referrer policy. Keep full-film aspect ratio; don't crop controls.

Load the documented player.js adapter once via a shared loader, only when needed. Explain any dependency before installation; prefer supported CDN loader with error handling and narrow local types. Subscribe when ready, remove listeners with the supported API, clear timers and discard stale callbacks after replacement. Do not invent a destroy method. Include an initialization timeout and retry path without permanently covering accessible native controls. Do not use iframe load as a playing event or read its cross-origin DOM.

Test with a controlled fake iframe/API for deterministic states; separately verify a real Bunny film, mute/unmute, fullscreen, autoplay rejection and route cleanup. Do not claim mocked playback proves production streaming.

### B4 — Homepage background loop (medium; depends on B1/B2 policy)

Own: `components/video/HeroVideo.tsx`, `components/video/HeroVideo.module.css`, `components/sections/home/HomeHero.tsx`, and optional hero settings in `content/home.json` (sole owner).

Branch only the media child when validated hero video is enabled. Preserve title, existing Reveal wrapper, height, breakpoints and image fallback. Match existing crop; no new parallax on the video in phase one. `<video muted loop playsInline>` plus poster; catch rejected play promises, show poster/manual Play. Add a separate labeled Pause/Play button, keep it outside decorative media and fully keyboard accessible. Respect visibility and manual pause; no audio track needed.

Acceptance: image-only config unchanged; enabled video no layout shift; pause, reduced motion, data saving, denied autoplay and decode failure work. Home card/marquee tests remain unchanged.

### B5 — Videos route composition and one-player coordinator (high; depends on B1/B2/B3)

Own: `components/sections/video/VideosPage.tsx`, `components/sections/video/VideosPage.module.css`, minimal branch in `app/(site)/work/[slug]/page.tsx`.

Branch only for `slug === 'videos'` with a valid enabled collection. Disabled config renders the current image project page exactly. Other project routes keep current shared ProjectHero/Story/Gallery/NextProject path. Do not mutate `ProjectGallery` to fit films.

Keep existing route metadata/navigation and visual typography/gutters. The new video-specific composition has featured player at the top, remaining-film cards below, and existing next-project link. Full players reserve their natural ratio; the photo hero's100vh crop is not a requirement for film controls. Do not repeat the featured film in the collection. Avoid showing placeholder photography/client copy as wedding-film metadata: consume approved film copy from B0; leave unrelated records unchanged.

Client state: activeFilmId initially featured when autoplay policy allows, otherwise null. Card activation replaces activeFilmId; all other cards are previews. At most one iframe exists. Ended playback never automatically advances to another film. Provide collection-level “Pause previews” toggle for continuous decorative motion; its preference, reduced motion and visibility all gate B2. Cap previews at two and stop them while interacting with full-film controls if necessary.

Acceptance: direct entry, client navigation, Back/Forward, rapid A→B→C selection, tab hide and leaving route produce no simultaneous full playback or lingering audio. Focus stays meaningful when a button is replaced by a player; keep a stable card heading and make the frame reachable without a focus trap.

### B6 — Integration, performance and regression review (high; depends on all)

Own: `migration/verification/bunny-stream.spec.ts`, `migration/verification/bunny-stream.md`, necessary test fixture assets/config isolated from production, final documentation. Only this agent touches shared config if CSP/deployment constraints require it.

- Mock delivery requests for repeatable tests. Assert no film B/C iframe or media-segment requests before click; distinguish previews from full film URLs. Assert max one iframe after rapid switching and zero after navigation away.
- Test reduced motion, data saving where emulation is possible, autoplay rejection, missing preview/poster, failed SDK load, player timeout, disabled/invalid config and empty collection. With zero configured films use existing image page rather than an empty section.
- Verify preview count limit, background pause and persistent manual pause. Verify title/controls/focus, stable aspect ratios, mobile/fullscreen and no layout overflow.
- Run real Bunny smoke checks separately: actual adaptive playback, seek, sound opt-in, 403/domain restrictions, valid preview files and cleanup. Use real iOS Safari and Android Chrome when available; label untested hardware.
- Measure cold/warm navigation with network throttling: time to poster, time from click/navigation to first playing frame, bytes before interaction, CLS and request counts. Initial target: poster visible with page content, no video-caused CLS, featured first frame within ~2.5s on a documented Fast4G test profile, clicked film within ~2s warm. These are targets, report actual results and conditions; do not hide loading or count iframe load as first frame.
- Run TypeScript, targeted ESLint and existing home/page-transition/gallery tests. Current gallery test expects photography on Videos: retain that assertion with video config disabled, and add video-enabled coverage. Do not weaken sticky assertions for the other five categories. Re-read current specs as other parity work may have landed since this plan.
- Check native page-wipe screenshots with live video: route transitions must neither trap a playing iframe nor leave audio. Preserve the wipe implementation unless evidence shows a narrow compatibility fix is necessary.
- If a CSP already exists, allow only required iframe/script/media/image origins; do not add wildcard allowances or introduce a restrictive sitewide CSP without auditing its effect. No Next image remotePatterns needed for plain img/video; add exact hosts only if using next/image.

## Parallel execution and release

Order: B0 + B1 preparation, then B2 and B3 in parallel; B4 after B2 policy contract; B5 after B2/B3; B6 last. Contracts are frozen by B1; agents request interface changes through lead instead of independently rewriting shared types. No two agents edit shared globals/config at once. No need to spawn agents just to implement this document.

Start by checking current Git state and PROGRESS.md: more parity fixes may have landed. Do not revert them to match earlier conversation state. Source modifications stay limited to the files above; leave other layout work alone.

Rollout: disabled config first; verify existing site; activate on preview using real assets; validate browser/performance evidence; enable production only when ready. Rollback: disable collection/hero flags independently, immediately restoring their original image paths without deleting data or reversing shared layout fixes. Do not leave fake Bunny URLs or secrets in a deployed build.

Definition of done: real films configured and processed; one featured muted autoplay attempt, other films click-only; moving previews visible under allowed policy; optional hero loop with pause; measured acceptable loading; no regressions in existing photo routes; errors/autoplay denial remain usable. Missing real assets means implementation may be code-complete but not production-verified.
