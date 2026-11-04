# React content editor: audit and implementation packets

Status: PLAN ONLY. No application or image changes made during this audit.
Audience: implementers working on small, explicitly bounded tasks. Follow packet dependencies; do not substitute global file replacement or string search/replace for occurrence editing.

## 1. Audit result: what works today

Read-only check: `GET http://127.0.0.1:3000/api/update-tool/images` returned HTTP200 and62 groups. No replacement or rebuild POST was executed because both mutate the working site.

| Finding | Evidence | Consequence |
| --- | --- | --- |
| Listing works with React | `images/route.ts` scans retained image files and imports `lib/asset-usage.json` | It lists physical assets, not editable page cards |
| Replacement is global | `replace/route.ts` accepts only `base` and rewrites every matching file | Every use of those URLs changes, across cards/pages/SEO |
| Twenty cards are not twenty stored entries | All six project JSON files contain five gallery images; `ProjectGallery.tsx` repeats them with `GALLERY_GROUPS = 4` | A repeated card has no independent editable identity |
| Gallery renderer assumes five-item groups | Fixed offsets0–4 in each group | Must define empty/partial groups before enabling additions/removals |
| Attribution overstates usage | script adds whole project documents to `/work` and selected projects to `/`; whole article documents to `/journal` | Gallery/body images appear attributed to pages where only covers render |
| Attribution misses composition | No explicit previous page→next-project cover relationship; selected slugs hardcoded; site/global fields not mapped | Cannot use the existing map to decide mutation scope |
| No text/video editor exists | Current UI accepts only image group and file | Requires structured content indexing, not another upload form |
| “Development-only” is documentation, not enforcement | No environment/access guard in any of three API handlers | Page/API mutations must be disabled outside the intended local environment |
| File writes can partially complete | Sequential in-place variant writes, no revision check/transaction | Errors/concurrent edits can leave mixed images |
| Upload validation is incomplete | No byte/pixel limit; SVG branch writes bytes without validating format | Do not reuse this implementation as the new ingestion service |
| Rebuild action conflicts with its own instructions | UI says stop dev first; endpoint runs build inside that server/workspace | Remove in-app rebuild execution; use a separate terminal/release workflow |
| Public content is statically imported | `lib/content.ts`, page metadata and app layout | Dev refresh/HMR and production rebuild are different; a JSON save is not a deployment |

Conclusion: current code remains suitable only for deliberate global legacy-image replacement. It is not safe for the user's independent-card requirement. Keep old asset files untouched when implementing the new editor.

## 2. Required user experience

Sidebar: Home, Work index, six project pages, About, Journal index, seven articles, Contact, Not found, and Shared site content. Route list must be derived from the actual route/content manifest; do not hardcode a second inconsistent list. Shared navigation/footer appear under Shared and as linked references from each page.

Within a page: sections in rendered order, with Text / Images / Videos / SEO & accessibility filters. Each item shows human label, current value/thumbnail, position, where it appears and whether it is shared. Gallery contains twenty separate numbered cards even when all placeholders repeat. Search across labels, values and page paths; paginate/virtualize only if measurement warrants it.

Editor selection identifies an occurrence (e.g. Weddings → Gallery → Photo6), never just a filename. Show preview, alt text, crop position, dimensions, usage and replace/select-library actions. Keep developer paths in an optional details panel, not the primary workflow.

Text editor distinguishes plain text, multiline text, links, SEO and accessibility labels. No arbitrary HTML editing. Show unsaved changes and Save/Discard. Saving is explicit; never submit each keystroke. Report “Saved locally; refresh preview” separately from “deployed”.

Image action choices:

1. **Replace this placement** (default): upload or choose an existing library asset; change only this occurrence. Detach from any linked group first, atomically with replacement.
2. **Use this image in selected placements**: one immutable asset assigned to chosen occurrences, independently. Future replacement of one does not update the others.
3. **Link selected placements**: explicit ongoing synchronization group. Show every member. A future “Update linked placements” changes all members, with a concrete affected-list confirmation in the tool.

Do not expose an ambiguous “replace everywhere” default. Same pixels, same filename and the same asset ID do NOT imply linked editing. Membership in an explicit group is the only signal for synchronized edits.

## 3. Identity model — implement this literally

Four different concepts; never collapse them:

- `assetId`: immutable stored media object/version. The bytes/URL are never overwritten. Many placements can reuse it without being linked.
- `occurrenceId`: one visual/editor placement, stable across reorder. Example `project:weddings:gallery:wg-006`. Responsive clones of the same logical slot share one occurrence; the lightbox is another view of the same gallery slot, not another editable image.
- `binding`: allowlisted canonical content field used for text/default metadata. One field may render in several places (project title on home card, work index and detail).
- `linkGroupId`: optional explicit set of media occurrences whose asset reference updates together. Never auto-create groups from matching URLs.

Suggested new authored documents:

```ts
// content/editor-types.ts
interface MediaAsset {
  id: string;
  kind: 'image' | 'bunny-video';
  src?: string;                  // local immutable image path
  width?: number;
  height?: number;
  originalName?: string;         // display-only, never filesystem path
  bunny?: { libraryId: string; videoId: string; deliveryOrigin: string };
  posterAssetId?: string;
  // Provider preview URL fields must align with the Bunny plan before use.
}
interface ImageOccurrence {
  id: string;
  assetId: string;               // fallback/current direct assignment
  alt: string;
  position?: string;
  linkGroupId?: string;
}
interface MediaLinkGroup {
  id: string;
  assetId: string;               // authoritative when occurrence is linked
  // Members are derived from occurrence.linkGroupId, not a second mutable list.
}
interface GallerySlot {
  id: string;                    // stable local ID, NOT array index or src
  occurrenceId: string;
}
```

Files: `content/media-assets.json`, `content/media-occurrences.json`, `content/media-link-groups.json`, `content/page-overrides.json` (text occurrence overrides only). Store canonical text in its existing JSON document; avoid duplicating all text into an unrelated CMS blob. A code-owned registry describes IDs, labels, routes, sections, bindings, field kinds and validation; it is NOT writable by API clients.

Resolution: image occurrence → linked group asset if linked, otherwise direct asset → `Asset` suitable for existing Media. Alt and crop belong to each occurrence and never propagate merely because assets are linked. Update-linked changes the group asset only. Unlink snapshots the currently resolved asset into the occurrence, then clears group ID. Replace-this snapshots/detaches and assigns its new asset in one transaction.

Render resolution must be shared between the editor index and public page, using pure helpers/static imported JSON. No `fs`, editor authorization code or secrets in client components. Editor APIs read disk fresh, rather than stale module-cached JSON. Public rendering keeps the existing build model initially. Use dynamic dictionary lookups so development JSON changes invalidate imports; verify HMR and full reload, and explain production rebuild requirement.

### Repeated gallery migration

For each current five-image gallery, materialize twenty `GallerySlot` records in the same displayed order. Assign stable IDs once (e.g. weddings-g001 through weddings-g020). Reuse existing media assets for placeholders but assign twenty DIFFERENT occurrence IDs, with NO linked group by default. Never derive an ID from filename; duplicates require distinct IDs.

Change ProjectGallery to resolve slots and chunk the actual ordered list in groups of five. Remove multiplication and fixed group count. Preserve current full / left pair plus sticky right / full layout for complete groups. For final incomplete groups: render1 as full;2 as two full images;3 as full then two equal columns without sticky;4 as full then the left pair with the right sticky image. Phone stacks all in order. Empty list renders no gallery. Explicitly guard every lookup; no undefined image props.

Lightbox gets the same resolved ordered assets and current stable selected-slot ID. Derive index at render; if selected slot is removed, close. Reorder changes only the slot array, not identity, image assignment or lightbox association. Use slot IDs as React keys. Creation uses a new unique ID; copying a slot creates a new occurrence independent by default.

A two-pass migration command must have dry-run/report mode and idempotence: detect migrated shape, never multiply existing twenty slots again. Preserve original local asset filenames/bytes. Validate all six pages before enabling writes.

### Covers and cross-page derived content

Materialize separate image occurrences at actual consumer boundaries: project hero, home selected card, work list card, work showcase preview, next-project band, hover canvas entry; article hero, journal card and related card; SEO image is separate. Start them with the same asset as their former source. Home and Work covers can then diverge without touching the project hero.

Use IDs containing placement context and record key (e.g. `home:selected:weddings:cover`, `work:list:weddings:cover`, `project:videos:next:weddings:cover`). Resolve at parent callsites, passing explicit resolved image overrides; do not infer page from `window.location` inside shared cards. Avoid migrating a source image and forgetting another consumer.

For canonical text shown in multiple places: default “Edit this placement” writes a typed entry to page-overrides; “Edit shared source” edits the original canonical field and lists all inheriting occurrences. Overrides remain unchanged and are clearly reported as excluded. “Reset to shared source” deletes the override. Navigation/footer default to their visibly shared scope, with the affected pages displayed. Every text-consuming component must use the resolver with a known occurrence ID, or the editor will lie about scope.

## 4. Detecting all content accurately

Build a deterministic registry from content schemas plus a render-consumer map. Recursively inventory JSON string fields for coverage, but classify them: visible text, alt/accessibility, SEO, links, media, route/ID/config or unsupported. Slugs, filenames, Bunny credentials, CSS values and internal keys must not become arbitrary text inputs.

Enumerate lists dynamically by stable entry IDs. Add stable IDs to editable list objects lacking them (service rows, article sections/paragraph entries if reorder is supported, commissions, navigation). String-array text may initially use index bindings ONLY with document revision checks and reorder disabled; do not promise stable identity for reorder until migrated.

A build/check command must fail on unclassified content fields, missing bindings and duplicate occurrence IDs, with a deliberate exclude list and reasons. Not every string is displayed; the index must distinguish source fields from rendered occurrences.

Extract hardcoded customer-facing copy to `content/ui.json`/a typed accessor, preserving exact defaults. Confirmed examples from source:

- ProjectStory “The story”; RelatedPosts “More notes”; PostCard “Read”.
- HomeServices Date/Service/Details/Open; AboutNumbers “Setting”; CommissionAccordion “Deliverables”.
- Work and Journal index hidden headings/labels; ArticleHero “Journal”; not-found copy and home link.
- Navbar Menu/Close and brand home label; footer/nav accessible labels.
- Gallery “Open image {number} of {count}”, lightbox labels and controls.
- Root layout metadata/default description/icons and metadata fallback asset; page SEO fields.

This list is a starting inventory, not a completeness claim. Search TSX literals, attributes, template strings and imported UI constants in public routes/components. Use an AST-based discovery script if existing tooling allows; any new package needs explanation. Discovery reports candidates; it must NEVER rewrite source at runtime. Keep formatting punctuation and computed counts separate; editable templates allow only registered placeholders and validate that required tokens remain.

Final coverage check compares normalized rendered text at every public route and relevant interactive states against registry origins/exclusions. Include desktop/mobile navigation, accordion panels, work previews, gallery lightbox, not-found and metadata. Account for intentionally duplicated accessibility/animation labels. A DOM crawler is evidence for missing bindings, not the write mechanism. Do not count scripts, SVG paths or the update tool's own interface as customer content.

## 5. Persistence, safe uploads and API contract

Local-file editor only in this phase. Do not claim it works as a public hosted CMS on ephemeral/read-only deployments. Default disabled outside development; require explicit local-editor enable flag. Guard page AND every endpoint, including old endpoints. Restrict to loopback serving with allowlisted Host/Origin and a server-issued session/CSRF token for mutations; reject forged cross-origin form posts. UI visibility alone is not authorization. If remote editing is requested later, implement authenticated persistent storage separately.

Replace old mutation endpoint with a disabled/410 response once the new workflow is live; old clients must not keep overwriting shared files. Remove executable rebuild route/button; document stop-dev/build/start in terminal. Do not run builds automatically on Save.

New API outline (names freeze in packet U1):

- `GET /api/update-tool/catalog`: page/section/occurrence index, current values, usage, revision.
- `POST /api/update-tool/uploads`: bounded multipart image → staged immutable asset/token + dimensions/preview. No page reference changed.
- `POST /api/update-tool/preview-change`: typed operation + baseRevision → proposed diff and complete affected occurrence list + expiring confirmation token for broad changes.
- `POST /api/update-tool/changes`: same typed operation + revision + confirmation if needed → committed revision and affected occurrences. Recompute/validate server-side; never trust client affected lists.
- `GET /api/update-tool/history`; `POST /api/update-tool/restore`: revision-checked restore as a new transaction, not a blind filesystem reset.

Operations: setTextOccurrence, setSharedText, resetTextOverride, assignAssetToOccurrences, createLinkGroup, replaceLinkedAsset, detachOccurrence, setOccurrenceMetadata, add/reorder/removeGallerySlot. Accept IDs/values only, never client filesystem paths or arbitrary JSON pointers. Server resolves paths from its allowlisted registry. Return400 invalid input,403 disabled/access denied,409 stale revision,413 oversized upload,422 invalid media/schema,500 unexpected write failure without leaking environment secrets.

Global revision is a hash of all editable authored documents, read inside an exclusive repository-level lock. Old tabs get409 and must reload/merge intentionally. A single-process mutex alone does not cover multiple Next workers; use a process-safe lock with documented stale-lock recovery. Never silently overwrite external hand edits.

Uploads: decode with Sharp, verify actual MIME/format and max byte/pixel dimensions, normalize EXIF orientation, strip unnecessary metadata, emit fresh UUID/content-addressed filenames under `public/uploads/`. Start with JPEG/PNG/WebP raster; reject SVG/HTML and animated uploads unless separately supported. Treat uploads as immutable. Retain source intrinsic dimensions; generate practical responsive renditions only if consumers use them. Do not resize every new image to old Framer variant dimensions or mutate all files sharing a hash. New filenames avoid stale-cache replacement problems.

Save transaction: acquire lock → reread/check revision → validate complete candidate documents/references → stage media and all changed JSON → journal/back up originals → publish media first → replace JSON via same-directory temp files/rename → mark committed → rebuild derived catalog → unlock. Multi-file rename is NOT a single atomic transaction: use a write-ahead journal and startup recovery, fault-injection tests and editor read gating during incomplete transactions. Public dev preview may transiently HMR during a save; don't expose this as a production transaction guarantee. Backups/journals live outside public/ and never contain credentials. On failure restore old documents; unused staged media may remain for later explicit cleanup, never delete a still-referenced asset.

Save and Undo must not revert unrelated source edits or delete gallery slots created later. Restore checks the current revision and shows exact affected fields. Garbage collection is separate, explicit, reference-checked and excludes original Framer assets in phase one.

## 6. Future video support

Align with `plans/bunny-stream-implementation.md` before changing film contracts. Asset library can expose `kind: bunny-video` with public provider IDs, poster and verified preview resources; private API/signing keys never enter catalog responses or content JSON. Initial Videos tab says “not configured” if integration is absent. Do not add nonfunctional upload buttons.

Full films, moving previews and hero reels are distinct roles. Occurrence metadata defines role, poster/crop and playback intent; sharing a film never automatically enables autoplay on every page. Independent replacement and explicit groups use the same semantics as images. Videos stay in Bunny; this local image upload endpoint must not accept multi-gigabyte films. Provide “select existing Bunny video” after the provider adapter exists; dashboard upload remains phase one. Local schema changes must not break Bunny plan feature flags or disabled fallbacks.

## 7. Implementation packets and ownership

All tasks read AGENTS.md and this document. Small agents must stop at packet boundaries and report missing contracts; never redesign the architecture to work around an incomplete dependency. No application work is authorized merely by this plan being written.

| Packet | Effort | Dependencies | Owned outputs and acceptance |
| --- | --- | --- | --- |
| U0: baseline/inventory | medium | none | `plans/update-tool-content-inventory.md`, read-only scripts under `scripts/editor/`; enumerate public route/section/binding/occurrence matrix, hardcoded gaps and capture current gallery/lightbox behavior. No app writes. |
| U1: schemas/resolvers | high | U0 | `content/editor-types.ts`, `lib/editor/schema.ts`, pure `lib/media-resolver.ts` and `lib/text-resolver.ts`; freeze operations/catalog types and runtime validators. Test link resolution, detach and text inheritance/override without touching routes. |
| U2: gallery migration | high | U1 | migration script, six project gallery data arrays, gallery-related `content/types.ts`, ProjectGallery/Lightbox integration, initial media documents. Dry run first; materialize20 independent slots per current gallery, preserve layout/order/lightbox, idempotent second run. No editor upload work. |
| U3a: page image bindings | medium | U2 | Home and Work parent/card callsites + their registry entries. One placement change must not alter hero/other cards; existing geometry unchanged. |
| U3b: remaining image bindings | medium | U3a | About/contact/article/related/next-project/SEO/root-icon bindings and complete media index. Derive precise usage from actual consumers. No duplicate registry ID or hidden global fallback mutation. |
| U4a: hardcoded text extraction | medium | U0,U1 | `content/ui.json`, typed accessor, component text-only changes. Preserve exact copy and semantics. Work in page-domain batches to avoid large diffs. No styling. |
| U4b: text occurrence binding | high | U4a,U3b | field/consumer registry and resolver wiring; canonical shared values plus per-occurrence overrides. Discovery coverage check must account for every user-facing string or an explicit exclusion. |
| U5: filesystem service | high | U1,U2 | `lib/editor/server/*`, locks/revisions/journal/media ingestion, new API handlers and legacy endpoint guards. Test in temp repository fixtures only. Inject mid-transaction failures and restart recovery. No live replacement tests. |
| U6: catalog/read API | medium | U3b,U4b,U5 | `lib/editor/catalog.ts`, catalog endpoint; sections in actual order, all repeated slots distinct, usage correct across derived pages. Fresh disk reads, no use of old base-hash map as authority. |
| U7a: page browser/editor UI | medium | U6 | `app/update-tool/page.tsx`, `components/update-tool/*` page list/search/filter/forms only. Save disabled until U7b; drafts preserved when navigating or explicit discard requested. |
| U7b: mutation UI | high | U7a,U5 | action dialogs/preview/Save/conflict/history flows. Default one placement; explicit affected list for groups/shared text. No silent global operation, handle errors and revoke object URLs on change/unmount. |
| U8: video adapter readiness | medium | U6 + Bunny contract | media/video registry adapter and configuration display; typed placeholders only until real provider integration. Same occurrence/group semantics, no credentials or full-file upload. |
| U9: integration/acceptance | high | U7b,U8 | `migration/verification/update-tool.spec.ts`, durable results, UPDATE_TOOL.md, PROGRESS.md/TASKS.md. Run matrix below and report all gaps; never mark “whole site editable” with unclassified text. |

Scheduling: U0→U1→U2 first. U5 can run alongside U3/U4 after contracts freeze because it owns server files. Execute U3a then U3b, and text extraction after image callsite work to avoid collisions. U7 UI starts from frozen catalog fixtures while U6 completes, but cannot enable saves before integration. One owner for registry/media JSON at a time; parent integrates ordered changes. Separate tasks may be split by page domain, not by overlapping files.

Every packet completion report: files changed, exact contract delivered, tests run/results, known limitations, and next dependency. No auto-commits, package installs without rationale, unrelated layout edits, blanket JSON reformatting or global search/replace.

## 8. Mandatory acceptance matrix

Use a disposable repo/content root with real-shaped fixtures. API test server must be pointed explicitly at that root; assert it is not production workspace before mutations.

1. Weddings has20 occurrences initially, each selectable by label and stable ID; other project galleries also retain their current displayed20.
2. Replace Weddings photo6 → only photo6 and its lightbox view change. Photos1/11/16, hero, Home, Work and other pages remain byte/reference-identical.
3. Assign the SAME library asset to Weddings6 and Portraits3 independently. Replace Weddings6 → Portraits3 remains unchanged, with no duplicate physical file needed for the initial reuse.
4. Link those two placements. Update group → exactly those two change. Replace-this on Weddings6 detaches it and leaves Portraits3 unchanged. Alt/crop never propagate through group asset updates.
5. Edit Home selected wedding cover → project hero, Work preview and next-project band unchanged. Test those placements' independent editing too.
6. Edit one title occurrence → only it changes. Edit canonical title → all inheriting occurrences update, existing overrides remain; preview lists both affected and excluded items. Reset override restores canonical value.
7. Change hardcoded UI copy through tool, then verify rendered result; template labels preserve counters. Text including `<script>` renders as literal safe text, never executes.
8. Save twenty distinct gallery uploads without losing slot identity. Reorder, duplicate, remove and add slots; test lengths0/1/2/3/4/5/19/20/21. No undefined access, repeat multiplication or lightbox mismatch; correct sticky behavior for complete groups.
9. True page attribution: a gallery-only image absent from Home/Work index; cover uses and predecessor next bands correctly included; selected lists driven by content. Shared global/SEO text and media labeled separately.
10. Concurrent tabs: stale save gets409, does not overwrite newer save. Failure on second JSON write recovers consistent state after restart. Unknown IDs, traversal payloads, oversized/invalid uploads and cross-origin requests rejected. Old replace endpoint cannot mutate files.
11. Save→dev reload shows content; restart retains edits. Production build in an isolated worktree consumes saved data. No claim of live production publishing. Tool/API inaccessible when disabled.
12. Newly uploaded URL is immutable; image cache cannot serve the prior upload at same URL. Assets still used anywhere cannot be deleted. Rollback is revision checked and preserves unrelated changes.
13. Existing home/card/marquee, wipe, gallery/sticky/lightbox and relevant navigation tests remain passing. Adjust old five-image fixtures intentionally for the new data contract, not to suppress failures. Read current suites; previous counts in PROGRESS may be stale.
14. Full text coverage report across all routes/states has no unexplained omissions. Hidden/derived strings accounted for; UI clearly marks remaining unsupported fields instead of silently dropping them.

Run targeted tests per packet, TypeScript, relevant ESLint and diff checks. Final build only where needed to verify production content compilation, isolated from running dev `.next`. No actual user-image overwrite as a test.

## 9. Cutover and rollback

First preserve current Git state and record existing output. Materialize independent gallery data and read resolution before enabling editing. Then add read-only catalog. Enable local save only when U5/U9 safety and independence tests pass. Legacy global replacement is retired before any new editor can save, preventing bypass.

Maintain backup/migration maps from original fields to stable IDs. Rollback uses a known pre-migration snapshot of code PLUS data together; never restore old gallery renderer against the new slot schema or multiply twenty slots four times. Keep original asset files permanently through initial rollout. No deletion of content, Framer originals or existing parity changes is part of this plan.
