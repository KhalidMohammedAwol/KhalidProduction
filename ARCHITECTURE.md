# Architecture

Concise source of truth for the React site.

## Runtime

The application is a Next.js 15 App Router project using React 19 and strict
TypeScript. Pages are Server Components by default. Client boundaries are
limited to navigation/state, motion, smooth scrolling and the existing image
update tool. There are no runtime requests to Framer.

## Request flow

1. Next resolves the canonical route under `app/(site)`.
2. Static pages and generated project/article params render React Server
   Components directly.
3. Content comes from typed JSON under `content/` through `lib/content.ts`.
4. Metadata is generated through `lib/metadata.ts`.
5. Shell components provide navigation, footer, smooth scroll, page transitions
   and old-worker retirement.

## Routes

- `/`
- `/work`
- `/about`
- `/journal`
- `/contact`
- `/work/[slug]` with six explicit slugs
- `/journal/[slug]` with seven explicit slugs
- `/not-found` behavior through `app/not-found.tsx`
- `/update-tool` and `/api/update-tool/*`

## Source layout

- `app/` — route compositions and API handlers.
- `components/layout/` — shell, navbar, mobile menu and footer.
- `components/motion/` — Lenis, wipe, reveals, parallax and worker retirement.
- `components/sections/` — page sections grouped by page domain.
- `components/cards/` and `components/ui/` — reusable cards and primitives.
- `content/` — typed, editable site records.
- `lib/` — content lookups, metadata and image route attribution.
- `styles/globals.css` — responsive design tokens, local font faces and styles.
- `public/assets/` — retained image and font files.
- `migration/` — migration plan, reference evidence and verification notes.

## Invariants

- Preserve local image filenames; the update tool replaces every size variant.
- Keep the intended rebrand: College Productions in nav, Services linking to
  `/journal`, no Latest work item.
- Keep page-level visible copy and ordering in `content/`.
- Do not reintroduce Framer HTML, generated classes, runtime imports or CMS
  payloads.
- Keep responsive boundaries at 810 and 1200 px.
- Run `npm run lint`, `npm run build` and `npm run test:e2e` after material UI or
  data changes.
