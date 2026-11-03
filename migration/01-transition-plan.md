# Transition plan (approval required before execution)

Phases 1 and 2 create documentation only. All tasks in 02-task-index.md are **todo**. No application implementation, package install, source deletion or execution commit is authorized by this document alone. Stop here for review.

## Architecture decisions

Retain the existing Next.js App Router, TypeScript, npm and locked application versions. Do not combine a framework upgrade with reconstruction. Use Tailwind for authored layout/type/spacing utilities, with semantic CSS variables, locally hosted @font-face declarations and small CSS modules for masks, complex rich text and custom effects. Generated snapshot CSS is evidence, never pasted wholesale as the new design system. Tailwind's default breakpoints do not match this site: configure 810 px and 1200 px, and keep exact media queries for typography exceptions.

Use Server Components by default. Put `"use client"` only on interactive links/controls, motion islands, the scroll controller, menus, accordion and transition coordinator. Install a normal `framer-motion` package for animations; forbid `framer`, `unframer`, copied site/runtime imports, Framer property controls and generated variants. Lenis may remain as a separately installed ordinary library because it is already essential to observed scrolling; start with the embedded 1.3.25 behavior. Explain dependencies when installing in Phase 3; lock compatible versions then, not by guessing future releases in this plan.

Keep existing same-origin image/font URLs under public/assets. A directory named framerusercontent.com does not itself cause a network dependency. This avoids rewriting hundreds of binary assets and preserves update-tool's replacement behavior. New data must resolve remote image/srcset URLs through the exact exporter map. Cleanup removes runtime/editor/CMS code while retaining local media/font files required by page data or the admin tool. Do not optimize/re-encode images during parity work.

```text
app/
  layout.tsx                      # minimal root + scoped site styles/providers
  (site)/layout.tsx               # shared SiteShell
  (site)/page.tsx                 # home; replaces app/page.tsx atomically
  (site)/{work,about,journal,contact}/page.tsx
  (site)/work/[slug]/page.tsx      # six explicit static params
  (site)/journal/[slug]/page.tsx   # seven explicit static params
  not-found.tsx                  # only after observed 404 contract is settled
  __migration/                   # temporary noindex component fixtures/preview
  update-tool/                   # existing UI retained
  api/update-tool/               # existing APIs; usage lookup adapted
components/
  ui/                            # Icon, Typography, Button, TextLink, Media
  layout/                        # Navbar, MobileMenu, Footer, SiteShell
  motion/                        # parallax, marquee, lit text, scroll/wipe
  cards/                         # ProjectCard, PostFeature, ServiceRow
  sections/{home,about,work,project,journal,contact}/
  pages/                         # small compositions, no embedded CMS queries
content/
  types.ts                       # readable shared contracts
  site.json, home.json, about.json, contact.json
  projects/<slug>.json            # one independently extractable record each
  journal/<slug>.json             # structured article blocks, not raw export HTML
lib/
  content.ts, asset-url.ts, metadata.ts
  asset-usage.json                # replace HTML scanning in update-tool
styles/
  globals.css, tokens.css, fonts.css
migration/
  00-audit.md, 01-transition-plan.md, 02-task-index.md
  questions.md, reference/, tasks/, verification/, 99-summary.md (later)
```

PascalCase component files and exported interfaces; camelCase props; lowercase kebab-case slugs/data filenames. Use relative imports (the repo has no alias). Explicit props replace opaque Framer IDs. Component content arrives via props; JSON owns visible copy and ordering. Use typed rich-text nodes for paragraphs, headings, emphasis, lists and links so article markup and text remain exact. Keep original empty alt text where present; do not invent descriptions or expose decorative duplicates to assistive technology.

## Dependency-ordered stages and definition of done

| Stage | Deliverable | Done gate |
|---|---|---|
| 0 — evidence/tooling | deterministic browser checks, lint, baseline, content/asset contracts | Initial build and lint outcomes recorded; direct/hydrated/navigation screenshots and behavior notes captured; no claim of visual parity yet |
| 1 — shared primitives | tokens/fonts/layout/type/icons/media/links/buttons | Isolated fixture matches source at phone/tablet/desktop; keyboard/focus checks; build and lint pass |
| 2 — composites and motion | cards/nav/menu/footer/scroll/parallax/marquee/text/accordion/wipe | All state variants visually compared; timing/scroll/input/reduced-motion tests pass; build and lint pass |
| 3 — data and sections | exact independent records; sections using approved components | Text/link/alt/SEO preservation checks plus section screenshots at breakpoints; no live Framer/CMS dependency; build and lint pass |
| 4 — pages and preview | compositions and dynamic route wrappers with explicit slug allowlists | All 18 routes compare against their static originals; history/deep links/not-found checked; build and lint pass |
| 5 — cutover | remove snapshot rewrites, install worker-retirement path, update image usage lookup | Canonical URLs reach new React pages, mixed-route navigation works, existing-worker and fresh contexts pass; admin behavior retained; build and lint pass |
| 6 — cleanup | bounded artifact deletion batches, final dependency/network review and summary | No live Framer runtime/editor/CMS reference; media self-hosted; all routes/state tests pass and build/lint pass; manual exceptions listed in 99-summary.md |

Records can be extracted alongside component work after shared types/asset mapping are established. UI implementation still follows primitives → composites → sections → pages. A later assembly task consumes finished modules rather than asking one small model to reconstruct a whole page.

## Verification mechanics

Capture baseline at 390×844, 810×1080, 1200×900 and 1440×1000, plus targeted 809/810 and 1199/1200 checks. Record browser/DPR, wait for fonts/images, sample top/middle/bottom positions, hover/focus/menu/accordion states and reduced motion. Store large screenshots/traces outside tracked source; keep evidence paths/hashes and findings in migration/verification. This keeps the per-task tracked file budget small. Do not hide entire dynamic regions with a screenshot mask; compare deterministic resting frames and separately validate motion timing/coverage.

Foundation tasks create a noindex `/__migration` area. Each component/section task owns a distinct fixture route, enabling a real visual check without editing a shared registry. Fixtures contain only props-driven examples. Each page composition also owns a temporary page fixture so its visual gate can pass before the integration preview exists. A later preview catch-all composes all 18 new pages; preview-only links route within that namespace while production links retain original destinations. Preview paths must never be emitted as canonical URLs or production data.

Create canonical App Router routes while snapshot rewrites still serve originals. For home, atomically remove `app/page.tsx` when creating `app/(site)/page.tsx` to avoid duplicate route definitions. Only the cutover task removes rewrite entries; otherwise a passing build can conceal a completely unused new page. Until cutover, navigation among snapshot and preview routes is a test concern; do not pretend a cross-document transition can be identical to the final single-router experience.

Build/lint verification is performed by the lead agent after each task, exactly as requested. **Serialize these checks and Git commits**, even if disjoint source tasks run in parallel: one shared `.next` directory cannot safely host concurrent builds or a build beside next dev. First task establishes a lint script. Run browser servers after builds or on isolated verification copies. Do not “fix” unrelated lint failures without documenting/splitting scope.

For new code, scan import specifiers (including dynamic imports), not just the substring “framer”: forbid packages `framer`, `unframer` and legacy public runtime paths; explicitly allow `framer-motion` only in animation modules. Also scan for absolute CDN fetches, `data-framer-*` runtime selectors and stale service-worker registration. Audit content/metadata exceptions separately from executable requests. Inspect browser network activity with Framer asset/runtime origins blocked, fresh storage, and a profile carrying the old service worker.

## Execution protocol after approval

1. Select a task whose dependencies are done. Spawn a subagent at the listed model tier and give it the task document plus **only its exact input paths**. The task embeds all needed conventions/contracts. Existing asset bytes may be served to a browser, but models do not need to inspect binary files. Missing evidence blocks that specific task; the lead prepares an amended bounded packet.
2. Work in dependency order. Independent tasks may run in parallel only if their complete output sets are disjoint, including data/fixtures/configuration. Shared package/config files make foundation tasks sequential.
3. Verify build, lint, forbidden imports and visual/behavior acceptance. Check old component references before deletion; co-bundled components wait for final whole-bundle cleanup.
4. Send a failure to the **same** subagent for one fix attempt. A second failure marks the task `blocked` with error/evidence; dependent tasks wait, unrelated ready tasks continue. The table starts with the requested todo/in-progress/done states; `blocked` is the explicit additional execution state required by the user's failure rule.
5. Update 02-task-index.md and the task's verification note and commit `migrate: <component name>`. Treat index/verification changes as lead bookkeeping; implementation budgets count the enumerated task outputs. Do not commit concurrent unfinished work.
6. Do not delete a module merely because its imports are zero in TSX: inspect HTML scripts/preloads, dynamic module imports, CSS URLs, service-worker maps and browser requests. Bounded cleanup tasks are sequential to make each intermediate build verifiable.

## Cleanup and rollback

Most of this export is vendored code. To honor the fewer-than-five-files task budget, deletion is explicitly split into groups of at most four exact files, not disguised as one directory deletion. Repetitive small-tier cleanup tasks are intentionally numerous. Start them only after new canonical routes and asset ownership are verified. Keep public/f2c-sw.js as a small retirement worker long enough to unregister old clients safely; it must contain no Framer map/runtime after the retirement task. Do not assume deleting its URL unregisters installed workers.

Retain old snapshots/runtime in Git history, not inside the served application. Rollback before deletion is the cutover/configuration commit; rollback after deletion reverts cleanup batches and cutover as needed. Existing installed workers must be tested on rollback too. Final summary lists verification coverage, retained non-runtime media, retained ordinary animation/scroll libraries, content/SEO exceptions and any manual checks. There is no existing npm Framer package to remove; final package cleanup removes only newly discovered unused packages and confirms that `framer-motion` is the explicit animation-only exception.
