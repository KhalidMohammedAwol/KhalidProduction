# Migration task index

**Migration complete on the `migration` branch.** This file remains the original
196-task dependency map and model-tier plan; execution was consolidated into the
final React implementation recorded in [99-summary.md](99-summary.md). The per-row
status values below are retained as historical planning state rather than live
task tracking.

196 tasks: 93 foundation/implementation/verification/documentation tasks and 103 cleanup tasks. Cleanup includes 86 legacy batches and 15 preview/fixture batches because each touches at most four files. These are short mechanical tasks, not additional UI features.

Task files repeat all conventions, props/types, inputs, outputs, preservation requirements and checks. Inputs that do not exist yet are explicitly produced by earlier tasks. Binary assets are served as-is, never regenerated in these tasks.

| ID | Title | Dependencies | Status | Model tier | Task file |
|---|---|---|---|---|---|
| 001 | Build and lint prerequisites | — | todo | medium | [verification-tooling](tasks/001-verification-tooling.md) |
| 002 | Capture visual and behavior baseline | 001 | todo | medium | [capture-baseline](tasks/002-capture-baseline.md) |
| 003 | Tailwind toolchain | 001, 002 | todo | small | [tailwind-toolchain](tasks/003-tailwind-toolchain.md) |
| 004 | Content contracts | 002 | todo | small | [content-contracts](tasks/004-content-contracts.md) |
| 005 | Scoped tokens and global styling | 003, 004 | todo | small | [design-tokens](tasks/005-design-tokens.md) |
| 006 | Local font faces | 005 | todo | small | [local-fonts](tasks/006-local-fonts.md) |
| 007 | Noindex fixture layout | 005, 006 | todo | small | [preview-layout](tasks/007-preview-layout.md) |
| 008 | Asset URL resolver | 004 | todo | medium | [asset-url-resolver](tasks/008-asset-url-resolver.md) |
| 009 | Site content | 002, 004, 008 | todo | small | [site-content](tasks/009-site-content.md) |
| 010 | Home content | 002, 004, 008 | todo | small | [home-content](tasks/010-home-content.md) |
| 011 | About content | 002, 004, 008 | todo | small | [about-content](tasks/011-about-content.md) |
| 012 | Contact content | 002, 004, 008 | todo | small | [contact-content](tasks/012-contact-content.md) |
| 013 | Project: videos | 002, 004, 008 | todo | small | [projects-videos](tasks/013-projects-videos.md) |
| 014 | Project: weddings | 002, 004, 008 | todo | small | [projects-weddings](tasks/014-projects-weddings.md) |
| 015 | Project: portraits | 002, 004, 008 | todo | small | [projects-portraits](tasks/015-projects-portraits.md) |
| 016 | Project: events | 002, 004, 008 | todo | small | [projects-events](tasks/016-projects-events.md) |
| 017 | Project: indoor-season | 002, 004, 008 | todo | small | [projects-indoor-season](tasks/017-projects-indoor-season.md) |
| 018 | Project: lifeguard-blue | 002, 004, 008 | todo | small | [projects-lifeguard-blue](tasks/018-projects-lifeguard-blue.md) |
| 019 | Article: one-colour-one-gesture | 002, 004, 008 | todo | small | [journal-one-colour-one-gesture](tasks/019-journal-one-colour-one-gesture.md) |
| 020 | Article: tailoring-in-tall-grass | 002, 004, 008 | todo | small | [journal-tailoring-in-tall-grass](tasks/020-journal-tailoring-in-tall-grass.md) |
| 021 | Article: packing-light | 002, 004, 008 | todo | small | [journal-packing-light](tasks/021-journal-packing-light.md) |
| 022 | Article: what-a-face-holds | 002, 004, 008 | todo | small | [journal-what-a-face-holds](tasks/022-journal-what-a-face-holds.md) |
| 023 | Article: colour-at-high-noon | 002, 004, 008 | todo | small | [journal-colour-at-high-noon](tasks/023-journal-colour-at-high-noon.md) |
| 024 | Article: warm-lamps-cold-coats | 002, 004, 008 | todo | small | [journal-warm-lamps-cold-coats](tasks/024-journal-warm-lamps-cold-coats.md) |
| 025 | Article: two-white-days | 002, 004, 008 | todo | small | [journal-two-white-days](tasks/025-journal-two-white-days.md) |
| 026 | Typed content loaders | 004, 009, 010, 011, 012, 013, 014, 015, 016, 017, 018, 019, 020, 021, 022, 023, 024, 025 | todo | small | [content-loaders](tasks/026-content-loaders.md) |
| 027 | SEO metadata adapter | 004, 009, 010, 013, 019 | todo | medium | [seo-adapter](tasks/027-seo-adapter.md) |
| 028 | Shared icons | 004, 005, 006, 007 | todo | small | [icon](tasks/028-icon.md) |
| 029 | Typography primitives | 004, 005, 006, 007 | todo | small | [typography](tasks/029-typography.md) |
| 030 | Layout primitives | 004, 005, 006, 007 | todo | small | [container](tasks/030-container.md) |
| 031 | Responsive media | 004, 005, 006, 007, 013 | todo | small | [media](tasks/031-media.md) |
| 032 | Site links and preview routing | 004, 005, 006, 007 | todo | medium | [site-link](tasks/032-site-link.md) |
| 033 | Outlined button | 004, 005, 006, 007, 028, 032 | todo | medium | [button](tasks/033-button.md) |
| 034 | Underline text link | 004, 005, 006, 007, 032 | todo | small | [text-link](tasks/034-text-link.md) |
| 035 | Rolling navigation link | 004, 005, 006, 007, 032 | todo | medium | [nav-link](tasks/035-nav-link.md) |
| 036 | Menu button and row | 004, 005, 006, 007, 032 | todo | medium | [menu-controls](tasks/036-menu-controls.md) |
| 037 | Mobile navigation panel | 004, 005, 006, 007, 009, 035, 036 | todo | medium | [mobile-menu](tasks/037-mobile-menu.md) |
| 038 | Navbar state hook | 004, 005, 006, 007 | todo | medium | [navbar-state](tasks/038-navbar-state.md) |
| 039 | Responsive navbar | 004, 005, 006, 007, 009, 037, 038 | todo | medium | [navbar](tasks/039-navbar.md) |
| 040 | Responsive footer | 004, 005, 006, 007, 009, 035 | todo | small | [footer](tasks/040-footer.md) |
| 041 | Smooth scroll provider | 003, 004, 005, 006, 007 | todo | medium | [smooth-scroll](tasks/041-smooth-scroll.md) |
| 042 | Shared site shell | 004, 005, 006, 007, 009, 039, 040, 041 | todo | medium | [site-shell](tasks/042-site-shell.md) |
| 043 | Image parallax | 004, 005, 006, 007, 010, 031 | todo | medium | [image-parallax](tasks/043-image-parallax.md) |
| 044 | Scroll-driven marquee | 004, 005, 006, 007, 010 | todo | medium | [scroll-marquee](tasks/044-scroll-marquee.md) |
| 045 | Scroll-lit statement | 004, 005, 006, 007, 011 | todo | medium | [lit-statement](tasks/045-lit-statement.md) |
| 046 | Section reveal primitive | 004, 005, 006, 007 | todo | medium | [reveal](tasks/046-reveal.md) |
| 047 | Canvas image preparation | 004 | todo | medium | [canvas-image-loader](tasks/047-canvas-image-loader.md) |
| 048 | Hover canvas shuffle | 004, 005, 006, 007, 047 | todo | medium | [canvas-shuffle](tasks/048-canvas-shuffle.md) |
| 049 | Page wipe visual layer | 004, 005, 006, 007 | todo | medium | [wipe-mask](tasks/049-wipe-mask.md) |
| 050 | Route transition coordinator | 042, 049 | todo | large | [route-transitions](tasks/050-route-transitions.md) |
| 051 | Project card | 004, 005, 006, 007, 013, 031, 032 | todo | medium | [project-card](tasks/051-project-card.md) |
| 052 | Post feature and small card | 004, 005, 006, 007, 019, 031, 032 | todo | medium | [post-feature](tasks/052-post-feature.md) |
| 053 | Home service row | 004, 005, 006, 007, 010, 028, 031, 032 | todo | medium | [service-row](tasks/053-service-row.md) |
| 054 | Next-project band | 004, 005, 006, 007, 014, 028, 031, 032 | todo | medium | [next-project-band](tasks/054-next-project-band.md) |
| 055 | Commission accordion row | 004, 005, 006, 007, 011, 028, 029 | todo | medium | [commission-row](tasks/055-commission-row.md) |
| 056 | Commission group | 004, 005, 006, 007, 055 | todo | medium | [commission-group](tasks/056-commission-group.md) |
| 057 | Home hero | 004, 005, 006, 007, 010, 029, 043, 046 | todo | medium | [home-hero](tasks/057-home-hero.md) |
| 058 | Home intro | 004, 005, 006, 007, 010, 029, 033, 043 | todo | medium | [home-intro](tasks/058-home-intro.md) |
| 059 | Selected work grid | 004, 005, 006, 007, 010, 046, 051 | todo | small | [selected-work](tasks/059-selected-work.md) |
| 060 | All-projects hover band | 004, 005, 006, 007, 010, 032, 048 | todo | medium | [all-projects-band](tasks/060-all-projects-band.md) |
| 061 | Home services list | 004, 005, 006, 007, 010, 053 | todo | small | [home-services](tasks/061-home-services.md) |
| 062 | Closing booking CTA | 004, 005, 006, 007, 010, 029, 033 | todo | medium | [closing-cta](tasks/062-closing-cta.md) |
| 063 | About hero | 004, 005, 006, 007, 011, 043, 046 | todo | medium | [about-hero](tasks/063-about-hero.md) |
| 064 | About statement | 004, 005, 006, 007, 011, 045 | todo | small | [about-statement](tasks/064-about-statement.md) |
| 065 | About stills and light bands | 004, 005, 006, 007, 011, 043 | todo | medium | [about-media-band](tasks/065-about-media-band.md) |
| 066 | About numbers cards | 004, 005, 006, 007, 011, 031, 033 | todo | small | [about-numbers](tasks/066-about-numbers.md) |
| 067 | Commission section | 004, 005, 006, 007, 011, 056 | todo | small | [about-commissions](tasks/067-about-commissions.md) |
| 068 | About quote | 004, 005, 006, 007, 011, 045 | todo | medium | [about-quote](tasks/068-about-quote.md) |
| 069 | Project hero | 004, 005, 006, 007, 013, 031, 046 | todo | small | [project-hero](tasks/069-project-hero.md) |
| 070 | Project story | 004, 005, 006, 007, 013, 029, 033 | todo | small | [project-story](tasks/070-project-story.md) |
| 071 | Sticky project gallery | 004, 005, 006, 007, 013, 031 | todo | medium | [project-gallery](tasks/071-project-gallery.md) |
| 072 | Article cover and heading | 004, 005, 006, 007, 019, 029, 031 | todo | small | [article-heading](tasks/072-article-heading.md) |
| 073 | Article text and figures | 004, 005, 006, 007, 019, 029, 031 | todo | small | [article-body](tasks/073-article-body.md) |
| 074 | Related notes | 004, 005, 006, 007, 019, 052 | todo | small | [related-notes](tasks/074-related-notes.md) |
| 075 | Journal index section | 004, 005, 006, 007, 019, 052 | todo | small | [journal-grid](tasks/075-journal-grid.md) |
| 076 | Contact section | 004, 005, 006, 007, 012, 030, 032, 034 | todo | small | [contact-section](tasks/076-contact-section.md) |
| 077 | Work slide and title | 004, 005, 006, 007, 013, 031, 032 | todo | medium | [work-slide-title](tasks/077-work-slide-title.md) |
| 078 | Pinned work index | 004, 005, 006, 007, 026, 051, 077 | todo | medium | [work-index](tasks/078-work-index.md) |
| 079 | Home page | 026, 027, 044, 050, 057, 058, 059, 060, 061, 062 | todo | small | [home-page](tasks/079-home-page.md) |
| 080 | About page | 026, 027, 050, 063, 064, 065, 066, 067, 068 | todo | small | [about-page](tasks/080-about-page.md) |
| 081 | Work page | 026, 027, 050, 078 | todo | small | [work-page](tasks/081-work-page.md) |
| 082 | Project detail routes | 026, 027, 050, 054, 069, 070, 071 | todo | small | [project-page](tasks/082-project-page.md) |
| 083 | Journal index page | 026, 027, 050, 075 | todo | small | [journal-page](tasks/083-journal-page.md) |
| 084 | Journal article routes | 026, 027, 050, 072, 073, 074 | todo | small | [post-page](tasks/084-post-page.md) |
| 085 | Contact page | 026, 027, 050, 076 | todo | small | [contact-page](tasks/085-contact-page.md) |
| 086 | Canonical site layout | 050, 079, 080, 081, 082, 083, 084, 085 | todo | small | [site-route-layout](tasks/086-site-route-layout.md) |
| 087 | All-route migration preview | 079, 080, 081, 082, 083, 084, 085, 086 | todo | medium | [page-preview](tasks/087-page-preview.md) |
| 088 | Not-found compatibility | 031, 033, 034, 087 | todo | medium | [not-found-contract](tasks/088-not-found-contract.md) |
| 089 | Update-tool asset usage | 026, 087 | todo | medium | [admin-asset-usage](tasks/089-admin-asset-usage.md) |
| 090 | Worker retirement helper | 002 | todo | medium | [worker-retirement-helper](tasks/090-worker-retirement-helper.md) |
| 091 | Canonical route cutover | 087, 088, 089, 090 | todo | large | [canonical-cutover](tasks/091-canonical-cutover.md) |
| 092 | Canonical parity regression | 091 | todo | medium | [canonical-regression](tasks/092-canonical-regression.md) |
| 093 | Cleanup reachability gate | 092 | todo | medium | [cleanup-reachability](tasks/093-cleanup-reachability.md) |
| 094 | Remove export artifacts 001 | 093 | todo | small | [remove-export-001](tasks/094-remove-export-001.md) |
| 095 | Remove export artifacts 002 | 094 | todo | small | [remove-export-002](tasks/095-remove-export-002.md) |
| 096 | Remove export artifacts 003 | 095 | todo | small | [remove-export-003](tasks/096-remove-export-003.md) |
| 097 | Remove export artifacts 004 | 096 | todo | small | [remove-export-004](tasks/097-remove-export-004.md) |
| 098 | Remove export artifacts 005 | 097 | todo | small | [remove-export-005](tasks/098-remove-export-005.md) |
| 099 | Remove export artifacts 006 | 098 | todo | small | [remove-export-006](tasks/099-remove-export-006.md) |
| 100 | Remove export artifacts 007 | 099 | todo | small | [remove-export-007](tasks/100-remove-export-007.md) |
| 101 | Remove export artifacts 008 | 100 | todo | small | [remove-export-008](tasks/101-remove-export-008.md) |
| 102 | Remove export artifacts 009 | 101 | todo | small | [remove-export-009](tasks/102-remove-export-009.md) |
| 103 | Remove export artifacts 010 | 102 | todo | small | [remove-export-010](tasks/103-remove-export-010.md) |
| 104 | Remove export artifacts 011 | 103 | todo | small | [remove-export-011](tasks/104-remove-export-011.md) |
| 105 | Remove export artifacts 012 | 104 | todo | small | [remove-export-012](tasks/105-remove-export-012.md) |
| 106 | Remove export artifacts 013 | 105 | todo | small | [remove-export-013](tasks/106-remove-export-013.md) |
| 107 | Remove export artifacts 014 | 106 | todo | small | [remove-export-014](tasks/107-remove-export-014.md) |
| 108 | Remove export artifacts 015 | 107 | todo | small | [remove-export-015](tasks/108-remove-export-015.md) |
| 109 | Remove export artifacts 016 | 108 | todo | small | [remove-export-016](tasks/109-remove-export-016.md) |
| 110 | Remove export artifacts 017 | 109 | todo | small | [remove-export-017](tasks/110-remove-export-017.md) |
| 111 | Remove export artifacts 018 | 110 | todo | small | [remove-export-018](tasks/111-remove-export-018.md) |
| 112 | Remove export artifacts 019 | 111 | todo | small | [remove-export-019](tasks/112-remove-export-019.md) |
| 113 | Remove export artifacts 020 | 112 | todo | small | [remove-export-020](tasks/113-remove-export-020.md) |
| 114 | Remove export artifacts 021 | 113 | todo | small | [remove-export-021](tasks/114-remove-export-021.md) |
| 115 | Remove export artifacts 022 | 114 | todo | small | [remove-export-022](tasks/115-remove-export-022.md) |
| 116 | Remove export artifacts 023 | 115 | todo | small | [remove-export-023](tasks/116-remove-export-023.md) |
| 117 | Remove export artifacts 024 | 116 | todo | small | [remove-export-024](tasks/117-remove-export-024.md) |
| 118 | Remove export artifacts 025 | 117 | todo | small | [remove-export-025](tasks/118-remove-export-025.md) |
| 119 | Remove export artifacts 026 | 118 | todo | small | [remove-export-026](tasks/119-remove-export-026.md) |
| 120 | Remove export artifacts 027 | 119 | todo | small | [remove-export-027](tasks/120-remove-export-027.md) |
| 121 | Remove export artifacts 028 | 120 | todo | small | [remove-export-028](tasks/121-remove-export-028.md) |
| 122 | Remove export artifacts 029 | 121 | todo | small | [remove-export-029](tasks/122-remove-export-029.md) |
| 123 | Remove export artifacts 030 | 122 | todo | small | [remove-export-030](tasks/123-remove-export-030.md) |
| 124 | Remove export artifacts 031 | 123 | todo | small | [remove-export-031](tasks/124-remove-export-031.md) |
| 125 | Remove export artifacts 032 | 124 | todo | small | [remove-export-032](tasks/125-remove-export-032.md) |
| 126 | Remove export artifacts 033 | 125 | todo | small | [remove-export-033](tasks/126-remove-export-033.md) |
| 127 | Remove export artifacts 034 | 126 | todo | small | [remove-export-034](tasks/127-remove-export-034.md) |
| 128 | Remove export artifacts 035 | 127 | todo | small | [remove-export-035](tasks/128-remove-export-035.md) |
| 129 | Remove export artifacts 036 | 128 | todo | small | [remove-export-036](tasks/129-remove-export-036.md) |
| 130 | Remove export artifacts 037 | 129 | todo | small | [remove-export-037](tasks/130-remove-export-037.md) |
| 131 | Remove export artifacts 038 | 130 | todo | small | [remove-export-038](tasks/131-remove-export-038.md) |
| 132 | Remove export artifacts 039 | 131 | todo | small | [remove-export-039](tasks/132-remove-export-039.md) |
| 133 | Remove export artifacts 040 | 132 | todo | small | [remove-export-040](tasks/133-remove-export-040.md) |
| 134 | Remove export artifacts 041 | 133 | todo | small | [remove-export-041](tasks/134-remove-export-041.md) |
| 135 | Remove export artifacts 042 | 134 | todo | small | [remove-export-042](tasks/135-remove-export-042.md) |
| 136 | Remove export artifacts 043 | 135 | todo | small | [remove-export-043](tasks/136-remove-export-043.md) |
| 137 | Remove export artifacts 044 | 136 | todo | small | [remove-export-044](tasks/137-remove-export-044.md) |
| 138 | Remove export artifacts 045 | 137 | todo | small | [remove-export-045](tasks/138-remove-export-045.md) |
| 139 | Remove export artifacts 046 | 138 | todo | small | [remove-export-046](tasks/139-remove-export-046.md) |
| 140 | Remove export artifacts 047 | 139 | todo | small | [remove-export-047](tasks/140-remove-export-047.md) |
| 141 | Remove export artifacts 048 | 140 | todo | small | [remove-export-048](tasks/141-remove-export-048.md) |
| 142 | Remove export artifacts 049 | 141 | todo | small | [remove-export-049](tasks/142-remove-export-049.md) |
| 143 | Remove export artifacts 050 | 142 | todo | small | [remove-export-050](tasks/143-remove-export-050.md) |
| 144 | Remove export artifacts 051 | 143 | todo | small | [remove-export-051](tasks/144-remove-export-051.md) |
| 145 | Remove export artifacts 052 | 144 | todo | small | [remove-export-052](tasks/145-remove-export-052.md) |
| 146 | Remove export artifacts 053 | 145 | todo | small | [remove-export-053](tasks/146-remove-export-053.md) |
| 147 | Remove export artifacts 054 | 146 | todo | small | [remove-export-054](tasks/147-remove-export-054.md) |
| 148 | Remove export artifacts 055 | 147 | todo | small | [remove-export-055](tasks/148-remove-export-055.md) |
| 149 | Remove export artifacts 056 | 148 | todo | small | [remove-export-056](tasks/149-remove-export-056.md) |
| 150 | Remove export artifacts 057 | 149 | todo | small | [remove-export-057](tasks/150-remove-export-057.md) |
| 151 | Remove export artifacts 058 | 150 | todo | small | [remove-export-058](tasks/151-remove-export-058.md) |
| 152 | Remove export artifacts 059 | 151 | todo | small | [remove-export-059](tasks/152-remove-export-059.md) |
| 153 | Remove export artifacts 060 | 152 | todo | small | [remove-export-060](tasks/153-remove-export-060.md) |
| 154 | Remove export artifacts 061 | 153 | todo | small | [remove-export-061](tasks/154-remove-export-061.md) |
| 155 | Remove export artifacts 062 | 154 | todo | small | [remove-export-062](tasks/155-remove-export-062.md) |
| 156 | Remove export artifacts 063 | 155 | todo | small | [remove-export-063](tasks/156-remove-export-063.md) |
| 157 | Remove export artifacts 064 | 156 | todo | small | [remove-export-064](tasks/157-remove-export-064.md) |
| 158 | Remove export artifacts 065 | 157 | todo | small | [remove-export-065](tasks/158-remove-export-065.md) |
| 159 | Remove export artifacts 066 | 158 | todo | small | [remove-export-066](tasks/159-remove-export-066.md) |
| 160 | Remove export artifacts 067 | 159 | todo | small | [remove-export-067](tasks/160-remove-export-067.md) |
| 161 | Remove export artifacts 068 | 160 | todo | small | [remove-export-068](tasks/161-remove-export-068.md) |
| 162 | Remove export artifacts 069 | 161 | todo | small | [remove-export-069](tasks/162-remove-export-069.md) |
| 163 | Remove export artifacts 070 | 162 | todo | small | [remove-export-070](tasks/163-remove-export-070.md) |
| 164 | Remove export artifacts 071 | 163 | todo | small | [remove-export-071](tasks/164-remove-export-071.md) |
| 165 | Remove export artifacts 072 | 164 | todo | small | [remove-export-072](tasks/165-remove-export-072.md) |
| 166 | Remove export artifacts 073 | 165 | todo | small | [remove-export-073](tasks/166-remove-export-073.md) |
| 167 | Remove export artifacts 074 | 166 | todo | small | [remove-export-074](tasks/167-remove-export-074.md) |
| 168 | Remove export artifacts 075 | 167 | todo | small | [remove-export-075](tasks/168-remove-export-075.md) |
| 169 | Remove export artifacts 076 | 168 | todo | small | [remove-export-076](tasks/169-remove-export-076.md) |
| 170 | Remove export artifacts 077 | 169 | todo | small | [remove-export-077](tasks/170-remove-export-077.md) |
| 171 | Remove export artifacts 078 | 170 | todo | small | [remove-export-078](tasks/171-remove-export-078.md) |
| 172 | Remove export artifacts 079 | 171 | todo | small | [remove-export-079](tasks/172-remove-export-079.md) |
| 173 | Remove export artifacts 080 | 172 | todo | small | [remove-export-080](tasks/173-remove-export-080.md) |
| 174 | Remove export artifacts 081 | 173 | todo | small | [remove-export-081](tasks/174-remove-export-081.md) |
| 175 | Remove export artifacts 082 | 174 | todo | small | [remove-export-082](tasks/175-remove-export-082.md) |
| 176 | Remove export artifacts 083 | 175 | todo | small | [remove-export-083](tasks/176-remove-export-083.md) |
| 177 | Remove export artifacts 084 | 176 | todo | small | [remove-export-084](tasks/177-remove-export-084.md) |
| 178 | Remove export artifacts 085 | 177 | todo | small | [remove-export-085](tasks/178-remove-export-085.md) |
| 179 | Remove export artifacts 086 | 178 | todo | small | [remove-export-086](tasks/179-remove-export-086.md) |
| 180 | Remove preview files 01 | 179 | todo | small | [remove-preview-01](tasks/180-remove-preview-01.md) |
| 181 | Remove preview files 02 | 180 | todo | small | [remove-preview-02](tasks/181-remove-preview-02.md) |
| 182 | Remove preview files 03 | 181 | todo | small | [remove-preview-03](tasks/182-remove-preview-03.md) |
| 183 | Remove preview files 04 | 182 | todo | small | [remove-preview-04](tasks/183-remove-preview-04.md) |
| 184 | Remove preview files 05 | 183 | todo | small | [remove-preview-05](tasks/184-remove-preview-05.md) |
| 185 | Remove preview files 06 | 184 | todo | small | [remove-preview-06](tasks/185-remove-preview-06.md) |
| 186 | Remove preview files 07 | 185 | todo | small | [remove-preview-07](tasks/186-remove-preview-07.md) |
| 187 | Remove preview files 08 | 186 | todo | small | [remove-preview-08](tasks/187-remove-preview-08.md) |
| 188 | Remove preview files 09 | 187 | todo | small | [remove-preview-09](tasks/188-remove-preview-09.md) |
| 189 | Remove preview files 10 | 188 | todo | small | [remove-preview-10](tasks/189-remove-preview-10.md) |
| 190 | Remove preview files 11 | 189 | todo | small | [remove-preview-11](tasks/190-remove-preview-11.md) |
| 191 | Remove preview files 12 | 190 | todo | small | [remove-preview-12](tasks/191-remove-preview-12.md) |
| 192 | Remove preview files 13 | 191 | todo | small | [remove-preview-13](tasks/192-remove-preview-13.md) |
| 193 | Remove page verification fixtures 01 | 192 | todo | small | [remove-page-fixtures-01](tasks/193-remove-page-fixtures-01.md) |
| 194 | Remove page verification fixtures 02 | 193 | todo | small | [remove-page-fixtures-02](tasks/194-remove-page-fixtures-02.md) |
| 195 | Final dependencies and asset map | 194 | todo | small | [final-dependency-cleanup](tasks/195-final-dependency-cleanup.md) |
| 196 | Final verification and summary | 195 | todo | small | [migration-summary](tasks/196-migration-summary.md) |

## Lead execution bookkeeping

On first run use in-progress, then done only after build/lint/visual gates. If the same subagent fails its one fix attempt, use blocked and attach evidence; dependent tasks wait. A task finishing authored code but awaiting visual comparison is not done. Build output and untracked external screenshot artifacts are not implementation output files. The lead may update the index and per-task verification note as explicit execution bookkeeping.

Before each deletion, check for imports from outside the atomic deletion group. The framer runtime and its CSS-support chunk form a mutual-import group and are removed together after all external importers. Do not infer a component is unused merely from an npm dependency scan.
