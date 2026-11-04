# Content editor

The development-only page at `/update-tool` is now a React content editor for
the authored JSON content, replacing the old global image-group replacement UI.

## What it edits

- Text fields across Shared site content, Home, About, Contact, the six project
  pages and the seven journal articles. Fields support per-placement overrides,
  editing the shared source value, and resetting an override to the source.
- Gallery images per independent slot (20 stable slots per project). Replacing a
  slot uploads an immutable asset under `public/uploads/` and assigns it to that
  one placement only.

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

Open `http://localhost:3000/update-tool`. After saving text or assigning a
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
