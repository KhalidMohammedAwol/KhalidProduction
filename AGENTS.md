# AGENTS.md

Token-efficient workflow rules for this repository.

## Before working
- Read only files relevant to the current task.
- Search filenames and symbols (`rg --files`, `rg`) before opening files.
- Do not scan `node_modules`, `.next`, `dist`, `build`, `.git`, or media files.
- Avoid full-project audits unless explicitly requested.
- Never repeatedly read unchanged files during a task.

## While editing
- Prefer targeted edits over rewrites; do not modify unrelated code.
- Do not modify application code unless a task explicitly asks for it.
- Do not install packages without explaining why.

## Testing
- Run only targeted tests for the code you changed; do not test unrelated code.
- Do not run full builds (`npm run build`) unless needed.

## Communication
- Keep final responses under 150 words unless asked otherwise.
- ADD progressive Updates project state (`TASKS.md` / `PROGRESS.md`) only when work materially changes.

## Project context
- Next.js snapshot of a published Framer site. Pages under `public/` are byte-for-byte copies served by rewrites in `next.config.mjs`; they are not editable source.
- New editable pages go under `app/`, avoiding the 18 existing rewrite routes.
- `README.md` documents the export/editability workflow.
