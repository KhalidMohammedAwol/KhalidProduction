# ARCHITECTURE.md

Source of truth for coding agents. Concise by design; no application code was
authored — this repo is a static snapshot of a published Framer site hosted on
Next.js.

## What this is

A Next.js 15 App Router project whose job is to serve a byte-for-byte copy of
the published Framer site "alive-objects-149027.framer.app" (Cole Navarro,
photographer/filmmaker). Every page is a pre-rendered HTML file under
`public/`, returned by rewrite rules in `next.config.mjs`. The HTML is Framer's
minified output, not editable source. There is no app-level data layer,
database, or API; the only Next.js-authored code is two placeholder files under
`app/`.

## Stack

- Next.js 15, React 19, TypeScript 5.6 (App Router). `package.json` scripts:
  `dev`, `build`, `start`. No test script, no linter/formatter configured.
- Not a git repository.

## Top-level layout

- `next.config.mjs` — `beforeFiles` rewrites mapping each route to its
  `public/**/index.html`.
- `app/layout.tsx` — root layout: `<html lang="en"><body>{children}`; metadata
  title only.
- `app/page.tsx` — `Placeholder` component shown when no rewrite matched.
- `public/` — all site content (see below).
- `public/f2c-sw.js` — service worker serving local asset copies.
- `tsconfig.json` — strict TS, `moduleResolution: bundler`, includes
  `.next/types`.
- `next-env.d.ts` — generated Next types reference; do not edit.
- `README.md`, `AGENTS.md`, `TASKS.md`, `PROGRESS.md` — human/agent docs.

## Request flow

1. Request hits the Next server.
2. `rewrites().beforeFiles` (in `next.config.mjs`) checks the path against 18
   route patterns (each listed with and without trailing slash).
3. On match, Next serves the corresponding static `public/**/index.html` file.
4. If no rewrite matches, Next falls through to App Router routing, which has
   only the `app/page.tsx` placeholder.

Routing precedence is important: `beforeFiles` runs ahead of App Router file
routes, so a new `app/` page whose path collides with a rewrite is shadowed by
the static copy.

## `public/` anatomy

- Route directories, one `index.html` per route: `/` (`index.html`), `/about`,
  `/contact`, `/work`, `/journal`, plus 6 `/work/*` and 8 `/journal/*` leaf
  pages. Total 18 routes.
- `public/assets/` — a mirror of every remote origin the pages reference,
  organized by hostname so relative URLs resolve offline:
  - `app.framerstatic.com/` — Framer editor/runtime chunks, Inter font
    (`InterVariable.latin-*.woff2`), canvas-sandbox CSS/JS.
  - `framerusercontent.com/` — site-specific bundles under
    `sites/657mNOFGUsJBLm1rAOY4DC/` (`framer.*.mjs`, `motion.*.mjs`,
    `react.*.mjs`, `script_main.*.mjs`, `toplevel-deps.*.mjs`,
    `rolldown-runtime.*.mjs`), images, fonts (`third-party-assets/fontshare`),
    and CMS data under `cms/` (`*.framercms` files + `searchIndex-*.json`).
  - `site-*.framercanvas.com/` — production React/ReactDOM builds (incl.
    legacy server renderer).
  - `api.framer.com/`, `events.framer.com/`, `framer.com/`,
    `fonts.gstatic.com/` — small auxiliary files (fonts, auth token, edit
    assets).
- Page anatomy (all `index.html` files): Framer-generated `<head>` (SEO/OG
  meta, modulepreload links), one `<script type="module" data-framer-bundle="main">`
  entry (`script_main.*.mjs`), a service-worker registration, and two injected
  style blocks (`f2c-strip-framer-badge`, `f2c-strip-template-badge`) that hide
  Framer branding.

## Service worker (`public/f2c-sw.js`)

- Registered in every page via
  `navigator.serviceWorker.register("/f2c-sw.js")`.
- Contains a static map `M` from remote paths to local `assets/...` paths.
- `fetch` handler intercepts requests whose host is one of
  `framerusercontent.com`, `app.framerstatic.com`,
  `alive-objects-149027.framer.app`, and responds from the local copy.
- Handles byte-range requests for `.framercms` CMS files by slicing the local
  file to the requested range.
- `install` → `skipWaiting()`; `activate` → `clients.claim()`.

## Content/data flow

- Page text/SEO is baked into each HTML file.
- Dynamic Framer CMS data is fetched at runtime as `.framercms` range requests
  plus a `searchIndex-*.json`, all intercepted by the service worker and served
  from `public/assets/framerusercontent.com/cms/` and `sites/.../`.

## Conventions and gotchas

- `public/**/index.html` files are NOT editable source; do not hand-edit
  minified Framer markup. Design changes happen in Framer and are re-exported.
- Add new pages under `app/` (App Router), choosing paths that do not collide
  with the 18 rewrite sources.
- Every new rewrite in `next.config.mjs` needs both trailing-slash and
  non-trailing-slash entries.
- Keep `next-env.d.ts` untouched; it is regenerated.
- No tests exist; there is no `test` script.
