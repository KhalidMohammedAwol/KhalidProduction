# Canonical React verification

Verified on 2026-11-03 after removing snapshot rewrites.

## Automated

- `npm run lint`: passed.
- `npm run build`: passed; 18 canonical routes emitted.
- `npm run test:e2e`: 50/50 passed across desktop (1440×1000) and phone
  (390×844), including all routes, custom 404, mobile menu and Escape behavior.
- Full runtime sweep: all 18 routes at 390, 810, 1200 and 1440 px. No browser
  errors, failed requests, broken images, horizontal overflow or requests to
  Framer runtime/editor/CMS paths.
- Image API: GET returned 62 groups with route attribution and dimensions.

## Visual evidence

Baseline captures from the original snapshot were taken before cutover under
`/tmp/production-migration-baseline`. React captures after cutover are under
`/tmp/production-react`. These external paths are temporary evidence and are not
tracked source.

## Coverage notes

The custom worker registers only when an existing service-worker registration is
present, then unregisters itself. Normal motion, reduced motion, responsive
layouts, menu focus restoration, unknown routes and all local media references
were exercised in Chromium. Safari hardware testing remains outside this
automated run.
