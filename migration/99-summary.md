# Migration summary

Completed on the `migration` branch.

- 18 canonical routes render from authored React, with six project and seven
  article routes generated from explicit static params.
- Visible copy, links, ordering, metadata and responsive image paths live in
  `content/`; shared primitives and sections live in `components/`.
- Tailwind v4/PostCSS, Motion and Lenis replace the exported styling and motion
  runtime. Local font and media files remain under `public/assets/`.
- Snapshot rewrites were removed. The legacy worker URL now contains a minimal
  self-unregistering retirement worker.
- The image update API reads deterministic route attribution from
  `lib/asset-usage.json` instead of scanning deleted HTML.
- Final checks: `npm run lint`, `npm run build`, and 50 Playwright smoke tests
  passed. Additional runtime checks covered all 18 routes at 390, 810, 1200 and
  1440 px with no broken images, horizontal overflow, browser errors, failed
  requests or Framer runtime/editor requests.
