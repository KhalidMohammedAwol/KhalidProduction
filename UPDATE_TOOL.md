# Content editor

The development-only page at `/update-tool` is now a React content editor for
the authored JSON content, replacing the old global image-group replacement UI.

## What it edits

- Text fields across Shared site content, Home, About, Contact, the six project
  pages and the seven gallery pages. Fields support per-placement overrides,
  editing the shared source value, and resetting an override to the source.
- Homepage images, including the hero, intro portrait, SEO image and service-row
  images, under **Home → Images**.
- Add/remove video cards and edit their titles and YouTube/Vimeo links on the
  Videos page. Choose a cover when adding a card, then change it later under
  **Images → Video covers**.
- Gallery images per independent slot (20 stable slots per project). Replacing a
  slot uploads an immutable asset under `public/uploads/` and assigns it to that
  one placement only.
- Named photoshoot sections inside each photo project (including Weddings) and
  gallery page. Each section has its own photos, added from uploads or the media
  library. Empty sections stay hidden on the public page.

## Cover photos and removing individual photos

Select a project such as **Portraits**. Under **All** or **Images**, use
**Cover photo → Change cover photo**. Upload an image or choose one from the
library, set the crop, and click **Save cover photo**. The cover is shared by
its Home card, Work card/category preview, and photo project header. Gallery
pages have the same control for their listing card and header.

In **Images**, every gallery photo has a **Remove photo** button, including
photos in the original gallery. Removing one placement leaves the cover,
other placements, and the uploaded file intact. An emptied gallery stays empty.

On **Videos → Videos**, add up to 20 cards with a title, optional YouTube/Vimeo
URL, and a cover chosen from the media library. The editor shows how many slots
remain. Remove cards there; replace any card's cover later under
**Videos → Images → Video covers**. Removing a card keeps its image asset in the
media library.

## API

- `GET /api/update-tool/catalog` — pages, sections, fields, gallery slots,
  media library and the current content revision.
- `POST /api/update-tool/changes` — typed text/image operations with revision
  checking; stale writes return 409.
- `POST /api/update-tool/uploads` — staged image upload.
- `GET /api/update-tool/history` and `POST /api/update-tool/restore`.

The legacy `replace` and `rebuild` endpoints now return 410; rebuilds must be
run from a terminal (`npm run build`, then `npm run start`).

## Use

```bash
npm run dev
```

Open `http://localhost:3000/update-tool`.

To add a new wedding or other shoot:

1. Select its page in the sidebar, such as **Weddings**.
2. Click **Add photoshoot section**, enter its name, and click **Create section**.
3. In the Images tab, find the new section and click its **Add photos** button.
4. Select five or more photos together, check the displayed upload order, and click
   **Add photos** (the button includes the selected count). You can also add one photo
   from the library. Each consecutive group of five uses the existing layout: full
   width, two photos on the left, photo 4 sticky on the right, then full width.
   Ten photos produce two groups. Photos stack vertically on phones.
   Replace individual photos later to adjust their crops; you can also remove photos.
5. Refresh the page preview. The new section appears after the existing gallery,
   continuing with the same image spacing and no heading. Section names are only
   shown in the update tool; edit them under **Text → Photoshoot sections**.
6. To remove a shoot, click **Remove section** next to its name in the Images tab.
   This removes the section and its photo placements from the page. Uploaded files
   remain in the media library for reuse.

After saving text or assigning a
gallery image, refresh the preview to see changes. Restart with a production
build to deploy:

```bash
npm run build
npm run start
```

The editor is enabled only in development (or when `UPDATE_TOOL_ENABLED=1` for
an explicit local setup). It has no authentication and must never be exposed
publicly. Tests that mutate content should use a disposable copy of the
repository.

## Targeted verification

Run `node scripts/editor/test-covers.mjs` to verify cover editing and single-photo
removal across the editor and public pages in a disposable copy.

Run `node scripts/editor/test-sections.mjs` to exercise section creation, photo
assignment, validation, layout, and lightbox behavior in a disposable copy. It
does not change the repository's authored content.

Run `node scripts/editor/test-video-cards.mjs` to exercise card creation,
removal, cover assignment and override reindexing in a disposable copy.


## Public gallery visibility

Select a gallery or project page in the update tool and use **Hide from public** or
**Show to public**. Hidden galleries disappear from the `/gallery` index and
project categories disappear from Home and Work. Hidden pages also return not found
when visitors open their direct URLs. After changing visibility, rebuild
the production site with `npm run build` and restart it to publish the change.
