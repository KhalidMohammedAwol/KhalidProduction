# Bunny Stream integration guide

This guide tells you exactly how to connect your Bunny Stream account to this
site. The site code is already built; you only need to create a library, upload
the videos, and paste a handful of public identifiers into two JSON files. No
API key ever goes in the repo.

## 1. Create a Stream library

1. Sign in at [bunny.net](https://bunny.net) and open **Stream**.
2. Create a new library (or use an existing one) named after the site, e.g.
   `college-productions`.
3. Open the library settings and copy two values:
   - **Library ID** — a number used in the embed URL.
   - **Delivery hostname** — the CDN host Bunny gives you, shown in the library
     (usually something like `https://vz-xxxxx.b-cdn.net`). Copy the exact
     hostname from the dashboard; do not guess it from the Library ID.

Keep these two values in your notes. They are public identifiers, not secrets.

## 2. Choose your playback security

For a public portfolio the simplest working setup is:

- **Public library** with the **allowed referrer domains** set to your real
  domain(s), so nobody can hotlink your films.

If you enable **token authentication (signed playback)**, stop here: the current
site code intentionally does not support signed URLs yet. Signed playback needs
a small server endpoint that mints short-lived URLs, which must be reviewed and
tested separately. Start with public + domain restriction.

## 3. Select and upload the videos

Upload the high-quality master files (MP4 with H.264 video + AAC audio is the
safest). Bunny transcodes them into adaptive HLS for you.

Selection rules that matter for this site:

- Pick **one featured film** to sit at the top of `/work/videos`. It gets a
  muted autoplay attempt when someone opens the page.
- Order the remaining films how you want them to appear as cards.
- Give every film a real title and (optionally) a one-line description. Do not
  reuse the old photography copy.
- Note each film's width, height, and duration. Use the source dimensions, not
  a cropped player size.

For each uploaded video Bunny generates:

- A still **thumbnail** (`.../thumbnail.jpg`) to use as the card poster.
- **Moving previews** (`preview_hq.mp4` / `preview_hq.webm`), which the site
  plays as small, muted, looping thumbnails.

The generated `preview_hq.mp4` is usually fine, but if it is larger than
~500 KB, make your own 3–6 second, silent, low-resolution clip and host it in
Bunny instead. Keep the still thumbnail as the fallback either way.

### Optional homepage loop

If you want the homepage hero to play a short loop, export a separate
**6–12 second silent clip** (aim for ~3 MB or less) and upload it to Bunny.
Never point the homepage at a full wedding film.

## 4. Find each video's IDs and URLs

Open a video in the Bunny dashboard and note:

- **Video ID** (GUID) — used in the embed URL.
- **Thumbnail URL** — for the poster.
- **Preview URL(s)** — for the moving card.
- For the homepage, the direct MP4 URL of your short loop.

Common public URL shapes (verify against your own library):

```text
Embed:     https://player.mediadelivery.net/embed/{libraryId}/{videoId}
Thumbnail: https://{deliveryHostname}/{videoId}/thumbnail.jpg
Preview:   https://{deliveryHostname}/{videoId}/preview_hq.mp4
           https://{deliveryHostname}/{videoId}/preview_hq.webm
```

Use the exact hostname Bunny shows you. If a URL 404s, confirm the file exists
after Bunny finishes processing.

## 5. Fill in `content/videos.json`

Set `enabled` to `true` and fill in the collection:

```json
{
  "enabled": true,
  "libraryId": "123456",
  "deliveryOrigin": "https://vz-xxxxx.b-cdn.net",
  "featuredId": "featured-film",
  "films": [
    {
      "id": "featured-film",
      "videoId": "abc-def-123",
      "title": "A film title",
      "description": "One line about this film.",
      "durationSeconds": 72,
      "width": 1920,
      "height": 1080,
      "poster": {
        "src": "https://vz-xxxxx.b-cdn.net/abc-def-123/thumbnail.jpg",
        "alt": ""
      },
      "preview": {
        "mp4": "https://vz-xxxxx.b-cdn.net/abc-def-123/preview_hq.mp4",
        "webm": "https://vz-xxxxx.b-cdn.net/abc-def-123/preview_hq.webm"
      }
    }
  ]
}
```

Rules the site enforces:

- `featuredId` must match one of the film `id` values.
- Every `id` must be unique.
- Every `videoId`, duration, width and height must be non-empty and valid.
- `poster.src` may be a local path (e.g. `/assets/...`) or an HTTPS URL.
- Preview `mp4` / `webm` / `animatedWebp` URLs must be HTTPS on your
  `deliveryOrigin`.

If anything is missing or invalid the site silently falls back to the existing
photo version of `/work/videos`, so you can land partial work safely.

## 6. Optional: homepage loop in `content/home.json`

Inside `hero`, add a `video` block:

```json
"hero": {
  "title": "NAVARRO STUDIO",
  "image": { "src": "/assets/...", "alt": "" },
  "video": {
    "enabled": true,
    "mp4": "https://vz-xxxxx.b-cdn.net/short-loop.mp4",
    "webm": "https://vz-xxxxx.b-cdn.net/short-loop.webm",
    "poster": { "src": "/assets/...", "alt": "" },
    "width": 1920,
    "height": 1080
  }
}
```

Leave `enabled` as `false` or omit `video` to keep the current photo hero.

## 7. Verify

1. Restart the dev server or rebuild.
2. Open `/work/videos` and confirm the featured film appears with controls and
   the other cards show their moving previews near the viewport.
3. Test on a phone and with the OS "reduce motion" setting enabled: the site
   should show still posters until you click a film.
4. Check the homepage hero loop and its pause/play button if you enabled it.

## Troubleshooting

- **Nothing changed**: `enabled` is still `false`, or the JSON is invalid and
  the site fell back to the photo page. Check the dev server console for a
  `[video-content] Bunny collection disabled` warning.
- **Video won't play**: confirm the film URL works in a normal browser tab and
  that your domain is in the Bunny referrer allowlist.
- **Autoplay is silent**: that is expected. Browsers allow muted autoplay; sound
  stays off until the visitor taps the player's own control.
- **Preview is missing**: the preview file URL is wrong or the file has not
  finished processing. The card keeps its still poster.
