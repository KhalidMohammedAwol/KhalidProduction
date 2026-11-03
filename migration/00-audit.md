# Phase 1 audit

Audit date: 2026-11-03. Scope: the entire checked-in application and static export, including hidden configuration, every route HTML file, site bundles, CMS modules, service worker and mirrored vendor scripts. No application code was changed, dependencies installed, build run, or browser comparison claimed.

The complete census is in [07-file-census.md](07-file-census.md): 587 files excluding dependency/build/VCS directories and OS metadata; 355 textual files read/scanned. Binary media were inventoried by path and size, not decoded. Vendored editor code was inspected structurally for imports, origins and runtime signatures rather than manually reverse-engineering every editor function. The human-authored app, site component definitions, custom effects and route dispatch received targeted inspection. There are no source maps on disk despite sourceMappingURL comments.

## Principal finding

This is a **static snapshot reconstruction**, not a straightforward replacement of exported `.tsx` components. Next serves 18 HTML snapshots through 35 `beforeFiles` rewrite entries (root once; 17 other paths with two slash forms). The actual site hydrates using its own bundled React, Framer runtime and Motion. The editable Next app currently contains an otherwise-shadowed homepage placeholder, root layout and image-update tool.

No `framer`, `unframer`, or `framer-motion` package is present in package.json or package-lock.json. Removing npm dependencies alone would change nothing. The Framer dependency lives in the HTML, copied JavaScript modules, generated CSS, CMS readers, service worker and network references.

## 1. Stack

| Concern | Observed evidence |
|---|---|
| Next.js | package range `^15.0.0`; lockfile **15.5.28** |
| Router | App Router; no Pages Router; public snapshot rewrites precede App Router |
| React / React DOM | package ranges `^19.0.0`; lockfile **19.3.1** for both |
| Snapshot React | separate vendored runtime reports `18.3.1-next-f1338f8080-20240426`; do not import into the new React tree |
| TypeScript | package range `^5.6.0`; lockfile **5.9.3**; strict mode; no path aliases |
| Package manager | npm; package-lock.json v3; no competing lockfile |
| Other dependency | sharp `^0.35.5`, locked **0.35.5**, used by the image-update APIs |
| Styling | inline snapshot CSS, generated `framer-*` selectors, `--framer-*` and UUID color tokens; handwritten inline styles in update-tool; no Tailwind/CSS-in-JS package |
| Scripts | dev, build, start; **no lint or test script/configuration** |
| Framer runtime | `public/assets/framerusercontent.com/sites/657mNOFGUsJBLm1rAOY4DC/framer.CjQQSke8.mjs` (~379 KiB) |
| Motion runtime | sibling `motion._nljrpS-.mjs` (~151 KiB); exact upstream version not established |
| Other generated support | bundled React (~142 KiB), toplevel-deps (~150 KiB), bootstrap, rolldown runtime, metadata/typography modules, CMS readers, hidden badge |
| Smooth scrolling | Lenis **1.3.25** embedded in toplevel-deps; global wrapper uses intensity 40, i.e. duration 4 seconds, smoothWheel, vertical orientation, no infinite scroll |
| Editor / export artifacts | 262 files under app.framerstatic.com, framer.com edit/bootstrap code, framercanvas React copies, events script/responses and auth response artifact |

The local README's “nothing here is fetched from Framer” assertion is stronger than the evidence: absolute URLs remain in bundles/HTML, and only three hosts are intercepted by the service worker. Likewise ARCHITECTURE.md predates the update-tool and Git initialization. Use executable files and the present snapshot as evidence.

## 2. Page and endpoint inventory

All 18 exported pages share Main → Navbar (Nav Link, Menu Button, Menu Row) + Lenis + Footer. All inherit bootstrap page-transition behavior. Every HTML path below is a reference artifact, not editable source.

| Route | Snapshot / source | Page-specific components |
|---|---|---|
| `/` | `public/index.html` | Home: hero, ImageParallax, intro/Button, Project Card × selected work, All Projects Band + canvas shuffle, Scroll Marquee, Journal Row used as Services, Closing CTA |
| `/work` | `public/work/index.html` | Work: pinned index, active/inactive Slide and Title, Project Card list |
| `/about` | `public/about/index.html` | About: hero, Lit Statement, ImageParallax/stills/light bands, numbers cards, Button, About Rows → Commission Row → Plus + Layout Jump Preventer, quote |
| `/journal` | `public/journal/index.html` | Journal: Post Feature in featured and small/phone card forms; visible nav says Services, URL and journal content remain |
| `/contact` | `public/contact/index.html` | Contact: Email Link, Text Link, contact/social copy; no form |
| `/work/videos` | `public/work/videos/index.html` | Project: hero, story/Button when bound, sticky image gallery, Next Band/Arrow Right |
| `/work/weddings` | `public/work/weddings/index.html` | Same Project template, independent record |
| `/work/portraits` | `public/work/portraits/index.html` | Same Project template, independent record |
| `/work/events` | `public/work/events/index.html` | Same Project template, independent record |
| `/work/indoor-season` | `public/work/indoor-season/index.html` | Same Project template, independent record |
| `/work/lifeguard-blue` | `public/work/lifeguard-blue/index.html` | Same Project template, independent record |
| `/journal/one-colour-one-gesture` | `public/journal/one-colour-one-gesture/index.html` | Post: cover, date/category/read-time/title, three article sections, single figure + figure pair, related Post Feature cards |
| `/journal/tailoring-in-tall-grass` | `public/journal/tailoring-in-tall-grass/index.html` | Same Post template, independent record |
| `/journal/packing-light` | `public/journal/packing-light/index.html` | Same Post template; visible title is “Packing light for the road” |
| `/journal/what-a-face-holds` | `public/journal/what-a-face-holds/index.html` | Same Post template, independent record |
| `/journal/colour-at-high-noon` | `public/journal/colour-at-high-noon/index.html` | Same Post template, independent record |
| `/journal/warm-lamps-cold-coats` | `public/journal/warm-lamps-cold-coats/index.html` | Same Post template, independent record |
| `/journal/two-white-days` | `public/journal/two-white-days/index.html` | Same Post template, independent record |
| `/update-tool` | `app/update-tool/page.tsx` | Existing React image picker/upload/result UI; preserve |
| GET `/api/update-tool/images` | `app/api/update-tool/images/route.ts` | Groups image variants; scans public HTML to find usages; must change usage lookup before deleting snapshots |
| POST `/api/update-tool/replace` | `app/api/update-tool/replace/route.ts` | sharp replacement of variants, fixed source directory; preserve image filenames and directory |
| POST `/api/update-tool/rebuild` | `app/api/update-tool/rebuild/route.ts` | Spawns npm build; preserve existing functionality; do not exercise concurrently with dev/build |
| `/404` / unmatched paths | Framer bootstrap has a 404 page module, but **no public/404 snapshot or rewrite** | Bundled Not Found with Text Link + Button; direct request likely uses Next's default 404, while Framer navigation can use its own page; browser baseline must settle this |

Direct public `/*.html` URLs also exist because these are public files; they are artifacts, not additional designed pages. Decide whether old HTML URLs need redirects before pruning. Do not invent legacy slug redirects: prior slugs documented in PROGRESS.md are not current rewrite routes.

Full per-route text nodes, metadata, links/targets, alt text, image sources/srcsets, layer names and media queries are preserved as documentation in [reference/](reference/). Those extracts include hidden clones and badge markup; they are not a flattened visible-content specification.

## 3. Component inventory

[04-component-inventory.md](04-component-inventory.md) lists **all 39 site modules**, exact paths/sizes, importing files, child/module dependencies, symbols, variant labels and named layers. It identifies **42 named design components/custom wrappers**, plus two generated CMS rich-text factories. Co-bundled components have no standalone import path: their containing module importer counts and approximate same-file JSX factory counts are explicitly distinguished.

[05-behavior-contracts.md](05-behavior-contracts.md) gives component-specific state, dependency and effect contracts. Most “components” are internal symbols in a 23–153 KB chunk. A replacement's completion does **not** make its entire old chunk safe to delete. Whole-chunk cleanup waits until all snapshot routes have retired and all static/dynamic/CSS/service-worker references are gone.

## 4. Assets and remote dependencies

[06-asset-inventory.md](06-asset-inventory.md) records **224** media/font files: **152 JPG, 5 PNG, 14 SVG, 53 WOFF2**. No MP4/WebM/MOV file or video/iframe element was found in the 18 HTML snapshots. The video-labelled project is currently an image-based page. The homepage canvas uses **2D canvas**, not the hypothetical WebGL example in README.

- Primary assets: `public/assets/framerusercontent.com/images/`; font families include Sofia Sans Extra Condensed, Hanken Grotesk, Switzer, Martian Mono, and Inter/fallback faces. Preserve weight/style/Unicode subset and fallback metrics; the exact @font-face rules are in the asset inventory.
- Fonts also live under fonts.gstatic.com, fontshare and app.framerstatic.com. Preserve necessary files even when deleting adjacent runtime code.
- `public/assets/Photos/` contains only OS metadata (.DS_Store), not a site image; it is outside the update tool's scope.
- 522 service-worker URL mapping entries point to existing files. Query-specific image variants must map to the exact local filename, not simply drop query parameters.
- `public/f2c-sw.js` intercepts only framerusercontent.com, app.framerstatic.com and alive-objects-149027.framer.app; it slices CMS byte ranges. Initial uncontrolled loads, Google font URLs, metadata images and dynamically constructed CMS URLs require browser/network verification.
- Both CMS loaders name `*-chunk-default-0.framercms` files that are **not present**. The exported index files and baked HTML may satisfy current queries; a fully working offline CMS cannot be assumed.
- External Instagram/Vimeo/Behance and mailto links are user-facing destinations, not assets to mirror. Canonical URLs and OG metadata containing the old Framer domain must be preserved until an explicit domain change is approved.

## 5. Data

Two collections: `n824Hrhcl` (six current work records; slug field `jA97tgDm0`) and `rscs43Yw6` (seven current journal records; slug field `R_CZN5Ydq`). Their index files, modules and searchIndex are inventoried. Raw collection IDs are implementation details and should not survive in component props.

Extract explicit JSON records for each project and journal article, retaining exact text, link targets, alt text, image order, metadata, client/role/year/category, date formatting, reading time and next/previous/related ordering. Use structured rich-text blocks rather than lossy plain text. JSON is preferred here over MDX because there are only seven static articles and no authored JSX or MDX toolchain to retain.

Extract shared navigation/footer/contact content and homepage service labels into separate JSON. Homepage service rows are **not identical to article titles/excerpts**: keep their display overrides separate. Keep biography, numbers/uses, commission deliverables and quotes in about-page JSON. Do not reuse the old bundle's defaults over changed snapshot content.

Observed divergence: College Productions in the nav, NAVARRO STUDIO on the homepage, Cole Navarro in many titles/footer/SEO; Services in nav but journal URLs/articles; removed Latest work and client wall; five homepage service rows, despite inconsistent wording in PROGRESS.md. These are preservation requirements pending answers in [questions.md](questions.md), not an invitation to finish a rebrand.

## 6. Risks and evidence limits

| Risk | Evidence / containment |
|---|---|
| Page navigation parity | 320° wipe, 30% mask width, 0.8 s, ease `[.27,0,.51,1]`; prior full-reload interception broke it. Prototype arrival, exit, interrupted navigation, history and scroll restoration separately. Do not replace with an arbitrary fade. |
| Smooth scroll/effect coupling | Lenis duration 4 s; scroll readers use both events and polling. Retain Lenis as an ordinary library if baseline confirms the embedded behavior; do not substitute native scrolling silently. |
| Responsive header | Phone menu plus hidden desktop/tablet/phone variants; polling 150 ms, visibility threshold 80 px, direction delta 6 px. Focus, Escape, resize and navigation need verification. |
| Responsive exactness | Main boundaries 810/1200 px; typography presets use 809/1199 integer maxima while page variants use .98 maxima. Preserve and test boundary behavior rather than blindly using Tailwind defaults. |
| Custom effects | Canvas 90 ms image shuffle/DPR cap 1.5/concurrency 3; parallax formula; scroll-delta marquee; lit statement interpolation; accordion layout helper. Separate tasks and fixtures for each. |
| Snapshot vs hydration | Changed HTML and stale defaults can disagree after hydration or client navigation. Capture both; record unresolved differences instead of silently choosing bundle defaults. |
| Text and fonts | Huge condensed headings, exact line-height, manual wraps, fallback metrics and visible duplicates affect geometry. Font substitution is not acceptable. |
| CMS and images | Missing chunk payloads, binary range indexes, query-specific variants and changed images. Reconstruct from current route DOM and validated records, not a generic CMS dump. |
| Cutover / old workers | beforeFiles shadows new routes; installed worker survives deletion; direct HTML URLs and preloaded chunks can retain runtime dependencies. Staged worker retirement and verified route cutover are required. |
| Admin compatibility | Image listing currently finds route usage in HTML that will be deleted. Use a JSON asset-usage manifest first. Replacement endpoint remains tied to stable asset paths. |
| Existing admin exposure | Docs call update-tool local/dev-only; source has no authentication or environment guard. Preserve scope; flag deployment policy for review, do not add unrelated authentication in this migration. |

No pixel-identical or behavior-identical claim is possible from static inspection alone. Phase 3 starts with reproducible browser baselines and an initial build/lint result. Missing tooling/environment or unresolved baseline behavior blocks affected tasks, not unrelated component work.
