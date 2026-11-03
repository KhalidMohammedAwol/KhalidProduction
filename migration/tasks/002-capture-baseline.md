# 002 — Capture visual and behavior baseline

Status: todo. Recommended model tier: **medium**. Stage: foundation. Implementation budget: one bounded task, normally 5–15 minutes, 3 output files (verification execution is performed by the lead). If evidence or scope exceeds the packet, report a split instead of expanding it.

## Goal

Record the current site before any authored UI is introduced.

## Dependencies

001. All must be done before starting.

## Exact input files

- `package.json`
- `next.config.mjs`
- `PROGRESS.md`
- `migration/00-audit.md`
- `migration/questions.md`
- `migration/06-asset-inventory.md`
- `migration/reference/about.md`
- `migration/reference/contact.md`
- `migration/reference/home.md`
- `migration/reference/journal--colour-at-high-noon.md`
- `migration/reference/journal--one-colour-one-gesture.md`
- `migration/reference/journal--packing-light.md`
- `migration/reference/journal--tailoring-in-tall-grass.md`
- `migration/reference/journal--two-white-days.md`
- `migration/reference/journal--warm-lamps-cold-coats.md`
- `migration/reference/journal--what-a-face-holds.md`
- `migration/reference/journal.md`
- `migration/reference/work--events.md`
- `migration/reference/work--indoor-season.md`
- `migration/reference/work--lifeguard-blue.md`
- `migration/reference/work--portraits.md`
- `migration/reference/work--videos.md`
- `migration/reference/work--weddings.md`
- `migration/reference/work.md`

## Exact output files

- `playwright.config.ts`
- `migration/verification/baseline.spec.ts`
- `migration/verification/baseline.md`

## Shared conventions (complete for this packet)

This is a parity migration of a static Framer snapshot, not a redesign. Next App Router + strict TypeScript + npm; retain the locked Next/React versions. Use Server Components unless state, browser APIs or motion require a client boundary. Use relative imports, PascalCase component files, named props interfaces and camelCase props. Use Tailwind utilities, semantic CSS variables and only small scoped CSS modules for effects. No framer/unframer imports, copied runtime imports, generated Framer class names, Framer property controls or runtime data-framer selectors. framer-motion is allowed only for animation; ordinary Lenis is allowed only in the scroll provider.

Phone <810 px, tablet 810–1199.98 px, desktop >=1200 px. Typography presets also contain max-width 809/1199 rules: reproduce their observed boundary behavior instead of assuming Tailwind defaults. Read exact dimensions/typography/crops in the specified source selectors and HTML. Do not invent values or silently change a missing behavior. Preserve text, destinations, targets, metadata and alt text exactly, including empty alt strings. Keep College Productions in nav and existing Cole Navarro/NAVARRO STUDIO text elsewhere; Services still links to /journal. Removed Latest work/client-wall content stays removed.

New assets use same-origin /assets/... URLs resolved through the exporter map; keep existing image filenames so update-tool works. A hostname inside a local directory name is not a remote request. Keep props/data separate, no opaque CMS IDs. Semantic buttons for actions, anchors for navigation, visible keyboard focus, no duplicate accessible labels, touch/keyboard equivalent for hover-only interactions. Preserve normal-motion appearance; reduced motion uses immediate readable final states. Cleanup observers, timers and animation frames; no per-frame React state. Scope base styles to .site-root so update-tool is unaffected.

Only edit enumerated outputs. Read only enumerated inputs and this task, not other tasks or the rest of the repo. If the packet lacks necessary evidence or a public interface must change, report the gap to the lead; do not broaden scope. Reference HTML/bundles are read-only until explicitly listed as deletion outputs. Do not install packages unless this task explicitly owns package files and explains their purpose. Do not delete an old shared bundle on completion of a component task. The lead owns task-index updates, verification notes and commits.

## Shared type contracts (copy; no other task document required)

```ts
export interface Asset { src: string; alt: string; srcSet?: string; sizes?: string; width?: number; height?: number; objectPosition?: string }
export type Inline = { type: "text"; text: string; strong?: boolean; em?: boolean; href?: string; target?: string; rel?: string } | { type: "break" };
export interface RichBlock { type: "paragraph" | "heading" | "list"; level?: 2 | 3 | 4; children: Inline[]; ordered?: boolean; items?: Inline[][] }
export interface Seo { title: string; meta: { name?: string; property?: string; content: string }[]; links: { rel: string; href: string; type?: string; sizes?: string }[] }
export interface LinkItem { label: string; href: string; newTab?: boolean }
export interface ProjectRecord { slug: string; title: string; year: string; category: string; client: string; role: string; description: RichBlock[]; cover: Asset; gallery: { image: Asset; slot: string; sticky: boolean }[]; cta?: LinkItem; nextSlug?: string; previousSlug?: string; nextLabel?: string; previousLabel?: string; seo: Seo }
export interface ArticleSection { label?: string; blocks: RichBlock[]; figures: Asset[]; layout: "text" | "single" | "pair" }
export interface PostRecord { slug: string; title: string; dateISO: string; dateLong: string; dateShort: string; category: string; readingTime: string; excerpt: string; cover: Asset; sections: ArticleSection[]; relatedSlugs: string[]; seo: Seo }
export interface ServiceRecord { title: string; excerpt: string; dateLabel: string; href: string; image: Asset }
export interface Commission { number: string; title: string; meta: string; text: RichBlock[]; deliverables: RichBlock[] }
export interface SiteContent { brand: string; navigation: LinkItem[]; footer: { copyright: string; note?: string; links: LinkItem[] }; menu: { kicker: string; place: string; email: LinkItem; socials: LinkItem[] } }
export interface HomeContent { seo: Seo; hero: { title: string; image: Asset }; intro: { label: string; lead: string; bio: RichBlock[]; portrait: Asset; cta: LinkItem }; selected: { title: string; slugs: string[] }; allProjects: { link: LinkItem; note: string }; marquee: string; services: { heading: string; intro: string; items: ServiceRecord[] }; closing: { title: string; place: string; cta: LinkItem } }
export interface AboutContent { seo: Seo; hero: { title: string; label: string; image: Asset; meta: string[] }; statement: { label: string; text: string }; bands: { image: Asset; caption: string; captionLines?: string[] }[]; numbers: { label: string; lead: string; body: RichBlock[]; cta: LinkItem; cards: { index: string; title: string; description: RichBlock[]; value: string; art?: Asset; uses: string[] }[] }; commissions: { title: string; intro: string; items: Commission[] }; quote: string }
export interface ContactContent { seo: Seo; email: LinkItem; workLabel: string; intro: string; locationLabel: string; location: string; socialsLabel: string; socials: LinkItem[]; directLabel: string }
```

## Props / public interface

```ts
Not a component; browser matrix is { route: string; viewport: { width: number; height: number }; state: string; reducedMotion: boolean }.
```

## Behavior to preserve

Capture all 18 direct loads and representative hydrated/client-navigation states, menu, commission rows, hover work preview, canvas shuffle, scroll effects and 320° page wipe. Check /404 and unknown URL separately. Fresh and existing-worker contexts; record actual external requests.

## Steps

1. Run a local original-site server, with no concurrent build.
2. Capture all routes at the four common widths; add breakpoint edges for home/about/work. Wait for fonts and images.
3. Store screenshots/traces in an external verification directory and put exact paths/hashes plus browser/DPR in baseline.md.
4. Record HTML vs hydration content differences, 404 behavior, trailing-slash status/destinations, direct HTML URLs and network gaps.
5. Specify stable checkpoints for random canvas behavior; do not approve differences by masking them.
6. Any unresolved difference becomes a lead question, not invented acceptance data.
7. Configure Playwright to discover both .spec.ts and .test.ts under migration/verification. Keep baseline capture opt-in so normal final checks do not try to recapture deleted snapshot/preview URLs. Record exact commands for baseline and canonical projects. Verification screenshot/trace output stays outside tracked source.

## Acceptance criteria

- Lead runs `npm run build` and `npm run lint` after this task; both must pass. Foundation tasks establish lint first. Stop any dev server using the same .next directory; serialize builds.
- New/modified authored files have no import from `framer`, `unframer`, or legacy public bundles; inspect static and dynamic import specifiers. `framer-motion` is the deliberate animation-only exception, not a grep false positive.
- For UI: compare the owned fixture against the relevant source region at 390×844, 810×1080, 1200×900 and 1440×1000; test 809/810 and 1199/1200 if responsive. Verify hover, keyboard focus, touch, reduced motion and relevant open/active states. No unexplained visual differences. Record evidence paths; do not claim parity from a build alone.
- For data/utilities: compare serialized values and consumer appearance to the supplied original route; preserve text/links/alt/SEO/order exactly. For cleanup/tooling: no visual regression in affected or representative routes and no broken asset/network requests.
- No unrelated edits; no unhandled browser errors or hydration warnings introduced. If verification fails, the lead returns errors to the same subagent once; a second failure blocks the task and its dependents.

## What NOT to touch

Any path not listed in outputs; unrelated app/admin code; existing binary images/fonts; package/config files unless enumerated; other task fixtures; original HTML/bundles unless this is their explicit deletion task. Do not change visible copy, routes, SEO, alt text or add redesign features. Do not update the task index or commit other agents' unfinished work; the lead handles bookkeeping after verification.
