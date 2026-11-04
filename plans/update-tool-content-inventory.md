# Update tool content inventory — hardcoded UI text (U4a)

This file records hardcoded user-facing strings in page-domain components and
their `content/ui.json` keys after the U4a extraction pass. Gallery/lightbox
aria labels are owned by the U2 gallery-migration task and intentionally
excluded here.

| Component | String (before) | ui.json key |
| --- | --- | --- |
| components/layout/Navbar.tsx | `College Productions home` | `navigation.brandAria` |
| components/layout/Navbar.tsx | `Primary navigation` | `navigation.primaryAria` |
| components/layout/Navbar.tsx | `Mobile navigation` | `navigation.mobileAria` |
| components/layout/Navbar.tsx | `Close` / `Menu` | `navigation.closeLabel` / `navigation.menuLabel` |
| components/layout/Footer.tsx | `Footer links` | `footer.linksAria` |
| app/not-found.tsx | `[ 404 ]` | `notFound.kicker` |
| app/not-found.tsx | `Nothing here.` | `notFound.title` |
| app/not-found.tsx | `The frame you were looking for is not in this edit.` | `notFound.body` |
| app/not-found.tsx | `Back home` | `notFound.homeLabel` |
| components/sections/project/ProjectStory.tsx | `[ The story ]` | `projectStory.label` |
| components/sections/journal/ArticleHero.tsx | `[ Journal ]` | `articleHero.journalLabel` |
| components/sections/journal/RelatedPosts.tsx | `[ More notes ]` | `relatedPosts.label` |
| components/cards/PostCard.tsx | `[ Read ]` | `postCard.readLabel` |
| components/sections/about/AboutNumbers.tsx | `Setting` | `aboutNumbers.settingLabel` |
| components/sections/about/CommissionAccordion.tsx | `[ Deliverables ]` | `commissionAccordion.deliverablesLabel` |
| components/sections/home/HomeServices.tsx | `Date` / `Service` / `Details` / `Open` | `homeServices.labels.*` |
| components/sections/work/WorkIndex.tsx | `Work` | `workIndex.srTitle` |
| components/sections/work/WorkIndex.tsx | `[ Selected projects ]` | `workIndex.selectedLabel` |

## Remaining hardcoded user-facing strings

- Gallery/lightbox aria labels and open-image template: owned by the U2
  gallery-migration task. Keys already exist under `ui.gallery.*`.
- Decorative separators (`▪`, `↗`) and dynamically computed indexes (e.g.
  `01`, `02`, `0{index + 1}`) are intentionally kept inline; they are not
  independent editable copy.
- Root layout metadata defaults and fallback image (`lib/metadata.ts`) remain
  out of scope for this pass; they are owned by the SEO/binding work.
