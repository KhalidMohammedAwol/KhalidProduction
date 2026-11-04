# Homepage parity correction evidence

Reference: `4452ab5:public/index.html`, the last rebranded Framer export before migration. Supporting bundles: `Prb2rm4lNC1nnOvEWCLo13cm2rf_C69ZGj_ar40OH0o.C5dCVtFs.mjs` (Home / Mn marquee), `nTvJLuMwY.DO26bQOF.mjs` (Project Card). Recovered files remain outside the repository in `/tmp/home-parity`.

## Source-confirmed corrections

- Hero: 80px top padding, 24px gap, 80vh image, headline aspect 916:160, sticky top64. Horizontal padding24/20/16 and bottom64/64/48 across desktop/tablet/phone.
- Intro: desktop columns1:1.4:1, 24px gaps, 128px vertical padding, portrait760px; tablet/phone single column with 48/40px gaps, 96/64px vertical padding, portrait640/480px. Copy is 12px Martian Mono, line-height1.6, max-width320px desktop and560px smaller. Both copy columns stick at368px. Original About button restored.
- Selected work: full-width first/fourth cards, half-width second/third on desktop/tablet; single column on phones. Heights560/680/680/560 desktop,440/520/520/440 tablet,400px phone. Heading aspect870:160. Existing rebranded labels and links preserved.
- Card captions belong inside images, with sticky top368 and difference blending. Heading64/48/40px, line-height.9. Year/category metadata appears on desktop hover or keyboard focus; remains visible on smaller/touch screens. The migrated client label did not exist in this card source and was removed. Image hover scale1.04 with source1s `[.05,.27,.1,1]` curve; hover movement is pointer gated.
- All-projects band:128/112/96px, replacing88vh collage geometry. Desktop centered title on dark strip; tablet/phone light strip, right arrow and tablet project count. Section margins24/20/16px.
- Marquee: source `Mn` consumes scroll displacement, one horizontal pixel per vertical pixel, reversing when scrolling upward and wrapping by measured item width. It does not autoplay. Restored square separators, .3em spacing,320/224/112px viewport heights, font100cqh and128px bottom space. ResizeObserver measures responsive/font changes; reduced motion stays static; listeners/frames clean up.
- Removed obsolete page-wipe styles after the transition component replacement.

The retired homepage does not use LitStatement. It uses ordinary24px scroll reveals and the `Mn` marquee; LitStatement belongs to About. No invented homepage character illumination was added.

## Validation

- Targeted ESLint passed for modified components and home spec.
- Initial eight Playwright checks passed across desktop and phone: card geometry/containment, sticky captions and keyboard metadata, idle/forward/reverse marquee behavior, reduced motion.
- After compact-band changes, all six affected marquee/reduced-motion/band checks passed.
- Browser sweep390/809/810/1199/1200/1440: no page errors or horizontal overflow. All first-card titles remained contained; sticky title top368 observed at each width.
- Screenshots: `/tmp/home-parity/cards-{width}.png`, `hero-1440.png`, `marquee-{width}.png`, `band-{390,810,1440}.png`. Inspected desktop and phone card screenshots. Static-source hero and intro geometry exactly matched current1440px rendering (1211.140625px and1016px section heights).

## Boundaries

This is not a claim of whole-page pixel parity. Static-source captures omit the retired runtime and cannot prove hydrated animation parity. Existing ImageParallax still differs from original hero Y25/portrait horizontalX30(10 on smaller screens). Desktop band hover still uses the migrated collage instead of the retired canvas shuffle. Services and closing CTA were not changed: e.g. original services padding48px24px96px (40px20px64px tablet,32px16px64px phone), while migrated services starts at145px (90px phone); original heading/intro are stacked, migration uses two columns. These remaining differences need separate source-based work.
