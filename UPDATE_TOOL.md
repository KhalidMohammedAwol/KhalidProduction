# Image Update Tool (`/update-tool`)

A dev-time admin page for replacing the site's images without touching the Framer markup,
CMS bundles, or service worker. It lists every image used on the site, lets you pick one,
upload a replacement photo, and overwrites that image plus all its `srcset` size variants
so the site updates with no markup changes.

## How it works

- **List** — `GET /api/update-tool/images`
  - Scans `public/assets/framerusercontent.com/images/`.
  - Groups files by base name, stripping the trailing `.<variant>.<ext>`.
  - Returns each group's variant paths, pixel dimensions, largest-variant preview, and
    the routes that reference the base hash (found by scanning `public/**/*.html`).
  - SVGs are single-file groups; the unused `public/assets/Photos/` folder is excluded.

- **Replace** — `POST /api/update-tool/replace` (multipart `base` + `file`)
  - Validates `base` against `^[A-Za-z0-9_-]+$` to prevent path traversal.
  - Resolves the base only against files inside the images directory.
  - For each raster variant (jpg/png/webp), reads its current dimensions with `sharp`,
    resizes the upload to those exact dimensions with `fit: "cover"`, and overwrites the
    same file path. Filename and extension stay unchanged.
  - For SVG groups, writes the raw uploaded bytes directly (no resize).
  - Returns the replaced paths. No HTML/CMS/service-worker edits are needed because
    the on-disk paths never change.

- **Rebuild** — `POST /api/update-tool/rebuild`
  - Runs `npm run build` in the project root and returns combined stdout/stderr.

## How to use it

1. Start the dev server:

   ```bash
   npm run dev
   ```

2. Open `http://localhost:3000/update-tool` (Next will use another port if 3000 is busy).

3. Pick an image group from the grid. Used-on routes and variant sizes are shown.

4. Choose a replacement file with the file input, check the preview, then click **Apply**.
   The result lists every file that was overwritten.

5. Hard-refresh the page that uses the image to see the change under `next dev`.

## Rebuilding for production

Runtime writes only take effect under `next dev`. To bake the new images into a
production build:

1. Stop the dev server — `next build` and `next dev` cannot share `.next`.
2. Click **Rebuild** on the page, or run `npm run build`.
3. Serve it with:

   ```bash
   npm start
   ```

## Notes and limits

- Dev-only and local: there is no authentication, so do not deploy this publicly.
- Uploads are center-cropped/resized to each variant's exact dimensions, so layout and
  `width`/`height` attributes stay correct.
- Only files under `public/assets/framerusercontent.com/images/` are affected.
