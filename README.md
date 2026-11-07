# College Productions

The published Framer site is now an editable Next.js App Router application.
All 18 public routes render from React components and typed local content; the
served site no longer depends on the Framer runtime or CMS.

## Run locally

```bash
npm install
npm run dev
```

Production checks:

```bash
npm run lint
npm run build
npm run test:e2e
```

## Structure

- `app/(site)/` contains the home, work, about, gallery and contact routes.
- `app/(site)/work/[slug]/` renders all six project pages from static params.
- `app/(site)/gallery/[slug]/` renders all seven gallery pages from static params.
- `content/` owns visible copy, link targets, image paths, ordering and SEO data.
- `components/` contains the shared UI, layout, cards, motion and page sections.
- `styles/globals.css` contains the responsive design system and local font faces.
- `public/assets/` contains the retained image and font files.
- `app/update-tool/` contains the existing image replacement workflow.

Edit page content in `content/`, not inside the rendered page components.
Images keep their original filenames so the update tool can continue replacing
every responsive variant in a group.

## Route behavior

The retired Framer service worker is replaced by `/f2c-sw.js`, which unregisters
itself for visitors with an old registration. Navigation uses the Next.js App
Router, with the original page-wipe motion, responsive menu, image parallax,
scroll reveals and reduced-motion fallbacks.
