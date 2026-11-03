# 178 — Remove export artifacts 085

Status: todo. Recommended model tier: **small**. Stage: cleanup. Implementation budget: one bounded task, normally 5–15 minutes, 4 output files (verification execution is performed by the lead). If evidence or scope exceeds the packet, report a split instead of expanding it.

## Goal

Delete only this verified group of unreachable legacy artifacts.

## Dependencies

177. All must be done before starting.

## Exact input files

- `migration/verification/cleanup-reachability.md` (created by a prerequisite)
- `migration/08-cleanup-manifest.md`
- `public/assets/framerusercontent.com/sites/657mNOFGUsJBLm1rAOY4DC/xtoFa7AoG.B2aCaJB4.mjs`
- `public/assets/framerusercontent.com/sites/657mNOFGUsJBLm1rAOY4DC/rolldown-runtime.Bi-D_2cA.mjs`
- `public/assets/site-981b7fe4bbeb7acd2f62779a37518cf09220367097a1f37684f3fb2c99.framercanvas.com/s/app.c439c6813776b71d1ad18ad5a15b973cee69a121/scripts/react-dom/react-dom-server-legacy.browser.production.min.js`
- `public/assets/site-981b7fe4bbeb7acd2f62779a37518cf09220367097a1f37684f3fb2c99.framercanvas.com/s/app.c439c6813776b71d1ad18ad5a15b973cee69a121/scripts/react-dom/react-dom.production.min.js`

## Exact output files

- `public/assets/framerusercontent.com/sites/657mNOFGUsJBLm1rAOY4DC/xtoFa7AoG.B2aCaJB4.mjs` — delete
- `public/assets/framerusercontent.com/sites/657mNOFGUsJBLm1rAOY4DC/rolldown-runtime.Bi-D_2cA.mjs` — delete
- `public/assets/site-981b7fe4bbeb7acd2f62779a37518cf09220367097a1f37684f3fb2c99.framercanvas.com/s/app.c439c6813776b71d1ad18ad5a15b973cee69a121/scripts/react-dom/react-dom-server-legacy.browser.production.min.js` — delete
- `public/assets/site-981b7fe4bbeb7acd2f62779a37518cf09220367097a1f37684f3fb2c99.framercanvas.com/s/app.c439c6813776b71d1ad18ad5a15b973cee69a121/scripts/react-dom/react-dom.production.min.js` — delete

## Shared conventions (complete for this packet)

This is a parity migration of a static Framer snapshot, not a redesign. Next App Router + strict TypeScript + npm; retain the locked Next/React versions. Use Server Components unless state, browser APIs or motion require a client boundary. Use relative imports, PascalCase component files, named props interfaces and camelCase props. Use Tailwind utilities, semantic CSS variables and only small scoped CSS modules for effects. No framer/unframer imports, copied runtime imports, generated Framer class names, Framer property controls or runtime data-framer selectors. framer-motion is allowed only for animation; ordinary Lenis is allowed only in the scroll provider.

Phone <810 px, tablet 810–1199.98 px, desktop >=1200 px. Typography presets also contain max-width 809/1199 rules: reproduce their observed boundary behavior instead of assuming Tailwind defaults. Read exact dimensions/typography/crops in the specified source selectors and HTML. Do not invent values or silently change a missing behavior. Preserve text, destinations, targets, metadata and alt text exactly, including empty alt strings. Keep College Productions in nav and existing Cole Navarro/NAVARRO STUDIO text elsewhere; Services still links to /journal. Removed Latest work/client-wall content stays removed.

New assets use same-origin /assets/... URLs resolved through the exporter map; keep existing image filenames so update-tool works. A hostname inside a local directory name is not a remote request. Keep props/data separate, no opaque CMS IDs. Semantic buttons for actions, anchors for navigation, visible keyboard focus, no duplicate accessible labels, touch/keyboard equivalent for hover-only interactions. Preserve normal-motion appearance; reduced motion uses immediate readable final states. Cleanup observers, timers and animation frames; no per-frame React state. Scope base styles to .site-root so update-tool is unaffected.

Only edit enumerated outputs. Read only enumerated inputs and this task, not other tasks or the rest of the repo. If the packet lacks necessary evidence or a public interface must change, report the gap to the lead; do not broaden scope. Reference HTML/bundles are read-only until explicitly listed as deletion outputs. Do not install packages unless this task explicitly owns package files and explains their purpose. Do not delete an old shared bundle on completion of a component task. The lead owns task-index updates, verification notes and commits.

## Props / public interface

```ts
Not a component; no props or public API changes.
```

## Behavior to preserve

Canonical pages, image bytes, fonts and admin behavior are unchanged. This batch contains at most four files; treat any mutual-import cycle in it as one atomic removal.

## Steps

1. Lead confirms zero incoming live or remaining legacy code references from outside this exact deletion batch, including dynamic imports, HTML/preloads, CSS and worker maps; run the planned importer-first order.
2. Verify every path is approved in the reachability report.
3. Delete only these exact paths, keeping all adjacent media/font files.
4. Run build/lint and representative canonical visual/network check.
5. If an incoming reference remains, stop this batch and report it; never delete a still-imported component.

## Acceptance criteria

- Lead runs `npm run build` and `npm run lint` after this task; both must pass. Foundation tasks establish lint first. Stop any dev server using the same .next directory; serialize builds.
- New/modified authored files have no import from `framer`, `unframer`, or legacy public bundles; inspect static and dynamic import specifiers. `framer-motion` is the deliberate animation-only exception, not a grep false positive.
- For UI: compare the owned fixture against the relevant source region at 390×844, 810×1080, 1200×900 and 1440×1000; test 809/810 and 1199/1200 if responsive. Verify hover, keyboard focus, touch, reduced motion and relevant open/active states. No unexplained visual differences. Record evidence paths; do not claim parity from a build alone.
- For data/utilities: compare serialized values and consumer appearance to the supplied original route; preserve text/links/alt/SEO/order exactly. For cleanup/tooling: no visual regression in affected or representative routes and no broken asset/network requests.
- No unrelated edits; no unhandled browser errors or hydration warnings introduced. If verification fails, the lead returns errors to the same subagent once; a second failure blocks the task and its dependents.

## What NOT to touch

Any path not listed in outputs; unrelated app/admin code; existing binary images/fonts; package/config files unless enumerated; other task fixtures; original HTML/bundles unless this is their explicit deletion task. Do not change visible copy, routes, SEO, alt text or add redesign features. Do not update the task index or commit other agents' unfinished work; the lead handles bookkeeping after verification.
