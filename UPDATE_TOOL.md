# Image update tool

The development-only page at `/update-tool` replaces an image group without
changing layout code or filenames.

## Behavior

- `GET /api/update-tool/images` lists groups from
  `public/assets/framerusercontent.com/images/`, returns dimensions, variants,
  previews and route attribution from `lib/asset-usage.json`.
- `POST /api/update-tool/replace` accepts multipart `base` and `file`, validates
  the base hash, and replaces every variant at its existing dimensions.
- `POST /api/update-tool/rebuild` runs `npm run build` and returns its output.

After editing content or route image usage, regenerate attribution:

```bash
npm run update:assets
```

## Use

```bash
npm run dev
```

Open `http://localhost:3000/update-tool`, choose a group, upload an image and
apply. Restart with a production build after changes:

```bash
npm run build
npm run start
```

The tool has no authentication and is intended for local development only. Do
not expose it publicly. Replacement tests should use a disposable copy because
the endpoint intentionally overwrites real image variants.
