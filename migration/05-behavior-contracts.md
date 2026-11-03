# Component-specific behavior contracts

Inventory paths/sizes and importer counts are in 04-component-inventory.md. This table complements module-scope feature flags with actual migration contracts. Every listed task embeds its own contract; an executing model does not need this file.

| Component / source area | Dependencies / responsibility | Task |
|---|---|---|
| Shared icons | Preserve path geometry, optical size, inherited color, stroke and scroll ring difference blend. Decorative icons are aria-hidden and not independently focusable. | [028](tasks/028-icon.md) |
| Typography primitives | Match font family/weight/size, tracking, leading, case and responsive boundaries; preserve semantic level separate from visual style. | [029](tasks/029-typography.md) |
| Layout primitives | Default page gutters are source-driven (frequently 16/20/24 px; work pinned index has its own 72px calculation). Do not enforce one gutter on every section. | [030](tasks/030-container.md) |
| Responsive media | Preserve src/srcset/sizes/aspect ratio/crop/alt and eager/lazy loading. Use native img initially to avoid next/image recropping or changed quality; never invent alt text. | [031](tasks/031-media.md) |
| Site links and preview routing | Preserve external/mailto/hash/new-tab/download/modified-click behavior. Plain internal clicks use context when present, otherwise Next Link. Preview prefixes only known internal site paths; canonical data never stores preview paths. | [032](tasks/032-site-link.md) |
| Outlined button | Outline/Outline Dark and corresponding hover states, arrow-in/out movement, border, padding, font and tap/focus feedback; whole button clickable. | [033](tasks/033-button.md) |
| Underline text link | Default/hover underline fill, exact label line-height, link targets and keyboard focus. | [034](tasks/034-text-link.md) |
| Rolling navigation link | Default/Plain hover variants; sizer and two rolling labels must yield one accessible name. Preserve source motion and exact label height. | [035](tasks/035-nav-link.md) |
| Menu button and row | Menu/Close word-box/rule transition; menu-row typography/hover. Button has aria-expanded/controls; visible text preserved. | [036](tasks/036-menu-controls.md) |
| Mobile navigation panel | Phone Open panel, kicker/email/socials/place, Escape closes, navigation closes, focus enters/restores, background content cannot receive focus while overlaid. Lock scroll without losing current position; reopening/resizing cleans up. | [037](tasks/037-mobile-menu.md) |
| Navbar state hook | Override ia: polling every 150 ms; reveal below 80px; hide downward/reveal upward past 6px delta; freeze hide decisions when menu open; route change closes/reveals. Mobile open state only below 810px. | [038](tasks/038-navbar-state.md) |
| Responsive navbar | Desktop/Tablet/Phone plus hidden states. Brand College Productions; Work/About/Services/Contact; no Latest work. Preserve blend/background, fixed positioning, 810/1200 widths, menu and hide/reveal transitions. | [039](tasks/039-navbar.md) |
| Responsive footer | Desktop/tablet/phone arrangements, copyright/divider/note/social/mail links, label rollover and spacing. Keep original year string, not current-year calculation. | [040](tasks/040-footer.md) |
| Smooth scroll provider | Observed settings: Lenis 1.3.25, smoothWheel=true, duration=4, vertical, infinite=false, anchors=true, allowNestedScroll=true, autoRaf=true, stop inertia on navigation. Preserve touch behavior and native scroll position readers. Reduced motion uses native immediate scrolling. | [041](tasks/041-smooth-scroll.md) |
| Shared site shell | Main template structure and offsets; .site-root, a main landmark and shared footer; no double page gutters. Preview flag is available for later navigation coordinator. | [042](tasks/042-site-shell.md) |
| Image parallax | Progress=(viewportHeight/2-(top+height/2))/(viewportHeight/2+height/2). Vertical clamp ±parallaxY/100*height*.5; horizontal amount clamp(1,100,parallaxX)*.12 percent of width. Preserve overflow/crop overscan; source defaults 40/10, actual hero usually25/1, home portrait30→10. | [043](tasks/043-image-parallax.md) |
| Scroll-driven marquee | Source Mn: scroll delta, not time autoplay; speed1,left,square,spacing.3em. Measure item width; repeat ceil(container/item)+1 clamped2..40, wrap phase without jump. Heading font fallback to Sofia and 100cqh source sizing. | [044](tasks/044-scroll-marquee.md) |
| Scroll-lit statement | jt: dim16%, softness22 chars; progress between viewport from/to percentages (defaults82/28; quote uses source-specific values). Interpolation .22, epsilon .0005, polling150ms. Preserve word grouping, one accessible full text and source fluid font sizes. | [045](tasks/045-lit-statement.md) |
| Section reveal primitive | Use measured source variants, not a universal new effect. Common easing [.12,.23,.27,1], .6s and .3/.4/.5 delays; some effects use spring200/damping70 or500/damping60. Wrapper must permit explicit settings where source differs. | [046](tasks/046-reveal.md) |
| Canvas image preparation | Original cover crop, no immediate repeat across shuffled cycles, ImageBitmap fallback and explicit resource cleanup. Work is browser-only; do not decode images at import time. | [047](tasks/047-canvas-image-loader.md) |
| Hover canvas shuffle | 2D canvas; 90ms cadence; DPR cap1.5; loader concurrency3; preload near viewport rootMargin600px; resize debounce200ms; randomized no-immediate-repeat cycles. Pointer exit pauses; reduced motion shows one stable frame. Canvas aria-hidden. | [048](tasks/048-canvas-shuffle.md) |
| Page wipe visual layer | Global enter mask: angle320°, width30%, opacity1, no translation/scale/rotation; duration.8s and ease[.27,0,.51,1] belong to coordinator. Match mask softness/direction from baseline; do not assume a hard clip polygon or invent an exit wipe. | [049](tasks/049-wipe-mask.md) |
| Route transition coordinator | 0.8s enter wipe with source easing, click/Back/Forward/deep-link behavior, current scroll restoration rules, close menu on navigation, handle rapid interrupted transitions. External/hash/modifier clicks remain native. Preserve outgoing view only if baseline requires it; no undocumented Next internals. | [050](tasks/050-route-transitions.md) |
| Project card | Default/tablet/phone image height/crop, title/year/category separator, hover image behavior and whole-card link. Preserve selected-work layout at the parent level. | [051](tasks/051-project-card.md) |
| Post feature and small card | Default/Small/Phone layouts; date/meta/category/read time/title/excerpt, rolling Read label, crop and hover. Post Card callsites use this same component. | [052](tasks/052-post-feature.md) |
| Home service row | Default/Phone, hover image/scrim/disc/arrow, date column and title/excerpt. Exactly five current services and existing journal hrefs; no substitution from article records. | [053](tasks/053-service-row.md) |
| Next-project band | Default/Phone cover/scrim/title/meta/disc/arrow, exact next/previous label and destination, hover effect. Do not show both directions when source shows one. | [054](tasks/054-next-project-band.md) |
| Commission accordion row | Closed/Open and Phone Closed/Phone Open; wipe/header/meta/plus/disc plus details/deliverables. Preserve spring/height behavior and click region. Semantic button with aria-expanded/controls, panel hidden when closed, keyboard activation. | [055](tasks/055-commission-row.md) |
| Commission group | About Rows default/phone and Layout Jump Preventer behavior. Determine independently open vs mutually exclusive from source/baseline; never assume accordion policy. Preserve height under footer and resize without permanent spacer. | [056](tasks/056-commission-group.md) |
| Home hero | Exact NAVARRO STUDIO wrap/scale and hero image. ParallaxY25/X1; source section height and header overlap; no stale default headline. | [057](tasks/057-home-hero.md) |
| Home intro | Statement/bio column widths, portrait crop and horizontal parallaxX30 desktop/10 tablet/phone, About me link, exact copy. | [058](tasks/058-home-intro.md) |
| Selected work grid | Four selected records in current order, asymmetric project layout and breakpoint-specific card sizes; source appear stagger. | [059](tasks/059-selected-work.md) |
| All-projects hover band | View all projects, 06 projects, correct hover canvas placement, dark/light text, mobile layout. Canvas active on hover/focus; reduced motion stable frame. | [060](tasks/060-all-projects-band.md) |
| Home services list | Services heading/intro/column labels and five rows, exact dates/labels/order/links. No client table or sixth invented service. | [061](tasks/061-home-services.md) |
| Closing booking CTA | Desktop/tablet/phone type scale, booking link, place/mark bottom and spacing; preserve source hover/reveal. | [062](tasks/062-closing-cta.md) |
| About hero | Cover parallax25/1, scrim, [ About ], Cole Navarro and since/place/role; exact breakpoint arrangement and appear delays. | [063](tasks/063-about-hero.md) |
| About statement | WHAT MOVES ME and lit paragraph with exact responsive font weight/size, statement grid/spacer and scroll trigger values. | [064](tasks/064-about-statement.md) |
| About stills and light bands | Both closely related image/caption band forms, source image crop/heights and parallax25/1; no extra labels. | [065](tasks/065-about-media-band.md) |
| About numbers cards | Aside lead/booking action; three cards including original artwork, index, foot and uses/squares. Exact stack/grid response. | [066](tasks/066-about-numbers.md) |
| Commission section | Section heading/intro and group spacing, no change to row expansion policy. | [067](tasks/067-about-commissions.md) |
| About quote | Exact quote spelling/punctuation and centered lit-text behavior; source quote ends at viewport to=41, inspect from/font values. | [068](tasks/068-about-quote.md) |
| Project hero | Cover/scrim, category/title, year/client/role and source appear delays. Preserve per-record alt and image crop. | [069](tasks/069-project-hero.md) |
| Project story | [ The story ]/description columns and conditional link Button only when source binds a visible CTA. | [070](tasks/070-project-story.md) |
| Sticky project gallery | Sticky left image, right media order/crops/gaps and mobile stacked layout. No lightbox/video invented; /work/videos currently contains images. | [071](tasks/071-project-gallery.md) |
| Article cover and heading | Cover/date/category/read time/title hierarchy and dot separators; exact title wrapping and no locale-dependent date changes. | [072](tasks/072-article-heading.md) |
| Article text and figures | Three article groups, source labels, text spacing, single/pair image placement, exact rich text. Pair collapses only where source does. | [073](tasks/073-article-body.md) |
| Related notes | [ More notes ] and related cards/grid in explicitly supplied order, excluding current post only as source does. | [074](tasks/074-related-notes.md) |
| Journal index section | Featured record and small-card grid with phone variants, exact ordering and source widths. Page remains journal content despite Services nav. | [075](tasks/075-journal-grid.md) |
| Contact section | Email Link H large underline fill plus work/location/social/direct-mail copy and TextLinks. No form; preserve exact mail and social targets. | [076](tasks/076-contact-section.md) |
| Work slide and title | Slide J and Title Y active/inactive opacity/scale/text treatment, cover/scrims/info, number/year/category/client/description. Title hover chooses preview; keyboard focus equivalent. | [077](tasks/077-work-slide-title.md) |
| Pinned work index | Pinned backdrop/slides/titles, pointer/focus selects active project, original initial selection and order, source phone/tablet index visibility and cards list below. Do not substitute an autoplay carousel. | [078](tasks/078-work-index.md) |

## Explicit non-replacements

- **Logo Card** in the Home chunk has Text/Image and hover variants, but current homepage HTML has no 05 Clients section. It is inventoried, not rebuilt or reintroduced. Remove its containing chunk only in verified cleanup.
- **Text / Framer / Badge** in PX9hIOIVM are hidden by injected strip-badge CSS in the export. No visible replacement. Remove hidden branding together with export references after cutover; do not introduce a new badge.
- **Layout Jump Preventer** measures ancestors every frame. Its user-visible sizing responsibility belongs to CommissionGroup; the Framer-specific polling helper is not retained.
- **Rich-text resolver factories** in the two *-1.js CMS modules are replaced by typed JSON and ArticleBody rendering, not by an emulated CMS runtime.
- **Runtime contexts / motion factories** are vendor internals, not individually authored site components. They are removed with runtime files; ordinary React/Next/framer-motion provide the relevant supported APIs.

The 404 task is deliberately gated on observed behavior: the mere existence of a bundled design does not prove a direct request currently renders it.

## Component-to-component dependencies in the original bundles

These are design-level dependencies, separate from the file import graph. Responsive overrides are generated runtime props; no separate source override files exist.

| Original component | Child design dependencies / binding | Framer-specific features to remove |
|---|---|---|
| Main | Navbar, Footer, Lenis, page slot | layout template, page effect wrapper, responsive override tables |
| Navbar | Nav Link, Menu Button, Menu Row; latest-work collection binding in stale source | seven explicit responsive/open/hidden variants, override ia, generated class names; preserve current removal of Latest |
| Footer | Nav Link | Desktop/Tablet/Phone variants and generated layout/styles; shared collection in same file is not a footer CMS binding |
| Nav Link | no design child; sizer and duplicate labels | Default/Plain variants plus hover, rolling text, generated classes |
| Menu Button | no design child; Menu/Close layers | controlled variants and animated text/rule |
| Menu Row | no separate design child | label/link state and generated typography/layout |
| Button | Arrow Up Right | Outline/Outline Dark and hover variants, arrow slot transforms, property controls |
| Text Link | no design child | underline fill hover, link property controls and generated CSS |
| Email Link | no design child | contact-sized underline fill and mail link, generated CSS |
| Arrow Up Right / Arrow Right / Plus | SVG only | generated size/color control wrappers; replace artwork without runtime |
| Scroll | ring + local arrow asset | generated wrapper and difference blend; no CMS |
| Project Card | image and typography preset | Default/Tablet/Phone, property controls, crop/hover, CMS values supplied by callers |
| Post Feature (Post Card uses) | image, duplicate Read label | Default/Small/Phone, property controls, hover; record bindings supplied by pages |
| Journal Row | image, disc/arrow artwork | Default/Phone and hover, date formatting, CMS article fields overridden by current home service copy |
| All Projects Band | canvas override + hidden cover list | Default/Tablet/Phone, project collection cover bindings, override Tt selecting Flash Image nodes |
| Closing CTA | Button | Desktop/Tablet/Phone and property controls |
| Logo Card | text/logo asset | Text/Image plus hover; absent in current HTML, remove without replacement |
| Commission Row | Plus, rich text | Closed/Open/Phone Closed/Phone Open, tap variant callbacks, height/wipe animation |
| About Rows | Commission Row ×4, Layout Jump Preventer | Default/Phone and sizing helper |
| Next Band | Arrow Right, background image | Default/Phone, property controls; next/previous project fields supplied by Project |
| Slide | cover/scrims and metadata typography | Active/Inactive variants; record props from Work |
| Title | project title/year link | Active/Inactive variants; Work handles selected record state |
| Home | Button, Project Card, Journal Row, All Projects Band, Closing CTA, Logo Card (stale), ImageParallax, Scroll Marquee | project/journal collection queries, appear effects, three page breakpoints, generated classes |
| About | Button, About Rows, ImageParallax, Lit Statement | responsive variants, appear effects, generated layout/CSS |
| Work | Slide, Title, Project Card | collection queries, hover-selected record, pinned/sticky layout, appear effects, three page variants |
| Project | Button, Next Band, image/gallery primitives | collection lookup by slug, next/previous relationships, sticky gallery, appear effects, responsive overrides |
| Journal | Post Feature | collection query/order, featured/small responsive variants |
| Post | Post Feature, CMS rich text, image primitives | slug lookup, related-query filtering/order, article rich-text resolution, responsive/appear effects |
| Contact | Email Link, Text Link | responsive page variants and generated CSS; no form/CMS submission |
| 404 | Text Link, Button, background image | responsive page variants; direct-route reachability unverified |
| Badge | Text, Framer logo | platform branding hidden by injected CSS; remove all three without visual replacement |
| ImageParallax | image | custom effect uses RenderTarget and property controls, scroll/resize/touch listeners |
| Scroll Marquee | text/separator helpers | RenderTarget/property controls, ResizeObserver, scroll-delta animation |
| Lit Statement | word/character spans | RenderTarget/property controls, scroll interpolation and accessible full-text copy |
| Lenis | no design child | Framer wrapper/property controls around ordinary Lenis; retain only ordinary scrolling behavior |
| Navbar override ia | Navbar | document-level click selectors, pathname polling and variant substitution; replace with explicit state |
| Canvas override Tt | All Projects Band | Framer render-target check, generated DOM selectors and custom 2D canvas loop |
| Layout Jump Preventer | ancestor layout | RenderTarget/property controls and frame-by-frame ancestor measurements; preserve outcome via intrinsic layout |

The typography modules and metadata modules are generated support, not additional missing visual components. Their exact paths, importers and sizes remain in 04-component-inventory.md.
