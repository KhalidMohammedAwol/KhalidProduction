// Runs mutations only in a disposable copy, never against the author's content.
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import sharp from "sharp";
import { chromium, expect } from "@playwright/test";

const root = process.cwd();
const copy = await mkdtemp(path.join(os.tmpdir(), "photoshoot-sections-"));
const port = 30000 + Math.floor(Math.random() * 20000);
const base = `http://127.0.0.1:${port}`;
let server;
let browser;
let output = "";
try {
  for (const name of ["app", "components", "content", "lib", "styles", "package.json", "tsconfig.json", "next-env.d.ts", "next.config.mjs", "postcss.config.mjs"]) {
    await cp(path.join(root, name), path.join(copy, name), {
      recursive: true,
      filter: (source) => ![".editor", ".contact-submissions"].includes(path.basename(source)),
    });
  }
  await symlink(path.join(root, "node_modules"), path.join(copy, "node_modules"));
  // Keep uploads private to the disposable copy; existing exported assets are read-only.
  await mkdir(path.join(copy, "public/uploads"), { recursive: true });
  await symlink(path.join(root, "public/assets"), path.join(copy, "public/assets"));
  server = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "dev", "-H", "127.0.0.1", "-p", String(port)], {
    cwd: copy, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"],
  });
  server.stdout.on("data", (chunk) => { output += chunk; });
  server.stderr.on("data", (chunk) => { output += chunk; });
  const catalog = async () => {
    const response = await fetch(`${base}/api/update-tool/catalog`);
    assert.equal(response.status, 200);
    return response.json();
  };
  await expect.poll(async () => {
    if (server.exitCode !== null) throw new Error(output);
    if (!output.includes("Ready in")) return 0;
    try { return (await fetch(`${base}/api/update-tool/catalog`)).status; } catch { return 0; }
  }, { timeout: 60000 }).toBe(200);

  const before = await catalog();
  const change = async (operations, revision) => {
    const response = await fetch(`${base}/api/update-tool/changes`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revision: revision ?? (await catalog()).revision, operations }),
    });
    return { status: response.status, body: await response.json() };
  };
  for (const operation of [
    { op: "createGallerySection", docId: "project.weddings", title: "  " },
    { op: "createGallerySection", docId: "home", title: "Invalid" },
    { op: "createGallerySection", docId: "project.videos", title: "Invalid" },
  ]) assert.equal((await change([operation])).status, 400);
  assert.equal((await catalog()).revision, before.revision);

  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${base}/update-tool`);
  await page.getByRole("button", { name: "Weddings", exact: true }).click();
  await page.getByRole("button", { name: "Add photoshoot section", exact: true }).click();
  await page.getByLabel("Photoshoot name").fill("Test wedding shoot");
  await page.getByRole("button", { name: "Create section", exact: true }).click();
  const section = page.getByRole("region", { name: "Test wedding shoot", exact: true });
  await expect(section).toBeVisible();
  let current = await catalog();
  const wedding = current.pages.find((entry) => entry.id === "project.weddings");
  const sectionId = wedding.gallerySections.at(-1).id;
  assert.equal((await change([{ op: "createGallerySection", docId: "project.weddings", title: "Stale" }], before.revision)).status, 409);
  const preview = await browser.newPage();
  await preview.goto(`${base}/work/weddings`);
  await expect(preview.getByRole("heading", { name: "Test wedding shoot", exact: true })).toHaveCount(0);

  await section.getByRole("button", { name: "Add photos", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Add photos to Test wedding shoot", exact: true });
  await dialog.locator("button").filter({ has: page.locator("img") }).first().click();
  await dialog.getByRole("button", { name: "Add photo", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(section.locator("article")).toHaveCount(1);
  current = await catalog();
  const photo = current.images.find((image) => image.sectionId === sectionId);
  assert.equal(photo.route, "/work/weddings");
  assert.deepEqual(current.images.filter((image) => !image.sectionId), before.images.filter((image) => !image.sectionId));
  assert.equal((await change([{ op: "createGalleryOccurrence", docId: "project.portraits", sectionId, assetId: photo.assetId }])).status, 400);
  assert.equal((await change([{ op: "createGalleryOccurrence", docId: "project.weddings", sectionId, assetId: "missing" }])).status, 404);

  const existingCount = before.images.filter((image) => image.route === "/work/weddings").length;
  // Exercise partial and full five-image layouts, including a second group.
  for (let count = 1; count <= 6; count++) {
    if (count > 1) assert.equal((await change([{ op: "createGalleryOccurrence", docId: "project.weddings", sectionId, assetId: photo.assetId }])).status, 200);
    await preview.goto(`${base}/work/weddings`);
    await expect(preview.locator(".project-gallery h2")).toHaveCount(0);
    await expect.poll(async () => {
      await preview.reload();
      return preview.locator(".project-gallery__item").count();
    }, { timeout: 15000 }).toBe(existingCount + count);
  }
  await preview.locator(".project-gallery__item button").last().click();
  await expect(preview.getByRole("dialog")).toBeVisible();
  await preview.keyboard.press("Escape");
  await expect(preview.getByRole("dialog")).toHaveCount(0);
  await preview.setViewportSize({ width: 390, height: 844 });
  assert.equal(await preview.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);

  // Titles remain editable through the existing text editor.
  assert.equal((await change([{ op: "setTextOverride", docId: "project.weddings", path: ["gallerySections", String(wedding.gallerySections.length - 1), "title"], kind: "text", value: "Renamed wedding" }])).status, 200);
  await preview.goto(`${base}/work/weddings`);
  assert.equal((await catalog()).pages.find((entry) => entry.id === "project.weddings").gallerySections.find((entry) => entry.id === sectionId).title, "Renamed wedding");
  await expect(preview.locator(".project-gallery h2")).toHaveCount(0);

  // The same section flow supports the standalone galleries.
  const post = before.pages.find((entry) => entry.kind === "post");
  const created = await change([{ op: "createGallerySection", docId: post.id, title: "New gallery shoot" }]);
  assert.equal(created.status, 200);
  assert.equal((await change([{ op: "createGalleryOccurrence", docId: post.id, sectionId: created.body.affected[0], assetId: photo.assetId }])).status, 200);
  await preview.goto(`${base}${post.route}`);
  await expect(preview.locator(`[data-photoshoot-section="${created.body.affected[0]}"] .project-gallery__item`)).toHaveCount(1);
  await expect(preview.locator(".project-gallery h2")).toHaveCount(0);

  // Removing all added photos hides the section without deleting its editable title.
  for (const image of (await catalog()).images.filter((image) => image.sectionId === sectionId)) {
    assert.equal((await change([{ op: "removeGalleryOccurrence", occurrenceId: image.occurrenceId }])).status, 200);
  }
  await preview.goto(`${base}/work/weddings`);
  await expect.poll(async () => {
    await preview.reload();
    return preview.locator(`[data-photoshoot-section="${sectionId}"]`).count();
  }, { timeout: 15000 }).toBe(0);
  await expect(preview.locator(".project-gallery__item")).toHaveCount(existingCount);
  // Upload ten consecutive photos through the UI and verify both repeating groups.
  await page.reload();
  await page.getByRole("button", { name: "Weddings", exact: true }).click();
  await page.getByRole("button", { name: "Add photoshoot section", exact: true }).click();
  await page.getByLabel("Photoshoot name").fill("Batch wedding shoot");
  await page.getByRole("button", { name: "Create section", exact: true }).click();
  const batchSection = page.getByRole("region", { name: "Batch wedding shoot", exact: true });
  await batchSection.getByRole("button", { name: "Add photos", exact: true }).click();
  const batchDialog = page.getByRole("dialog", { name: "Add photos to Batch wedding shoot", exact: true });
  const uploads = [];
  for (let index = 0; index < 10; index++) {
    uploads.push({
      name: `wedding-${String(index + 1).padStart(2, "0")}.png`, mimeType: "image/png",
      buffer: await sharp({ create: { width: 900, height: 600, channels: 3, background: { r: 50 + index * 18, g: 90, b: 140 } } }).png().toBuffer(),
    });
  }
  await batchDialog.getByLabel("Upload photos", { exact: true }).setInputFiles(uploads);
  await expect(batchDialog.getByRole("list", { name: "Photo upload order" }).locator("li")).toHaveText(uploads.map((file) => file.name));
  await batchDialog.getByRole("button", { name: "Add 10 photos", exact: true }).click();
  await expect(batchDialog).toHaveCount(0, { timeout: 30000 });
  await expect(batchSection.locator("article")).toHaveCount(10);
  const batchCatalog = await catalog();
  const batchId = batchCatalog.pages.find((entry) => entry.id === "project.weddings").gallerySections.at(-1).id;
  const batchImages = batchCatalog.images.filter((image) => image.sectionId === batchId);
  const storedAssets = JSON.parse(await readFile(path.join(copy, "content/media-assets.json"), "utf8"));
  assert.deepEqual(batchImages.map((image) => storedAssets.find((asset) => asset.id === image.assetId).originalName), uploads.map((file) => file.name));
  await preview.setViewportSize({ width: 1440, height: 1000 });
  await preview.emulateMedia({ reducedMotion: "reduce" });
  await preview.goto(`${base}/work/weddings`);
  const batchGroups = preview.locator(`[data-photoshoot-section="${batchId}"]`);
  await expect.poll(async () => {
    await preview.reload();
    return batchGroups.locator(".project-gallery__item").count();
  }, { timeout: 15000 }).toBe(10);
  await expect(batchGroups).toHaveCount(2);
  await expect(preview.locator(".project-gallery h2")).toHaveCount(0);
  const sectionGap = await batchGroups.first().evaluate((group) => {
    const previous = group.previousElementSibling.lastElementChild.getBoundingClientRect();
    const first = group.firstElementChild.getBoundingClientRect();
    return first.top - previous.bottom;
  });
  assert.ok(Math.abs(sectionGap - 4) < 1, "Sections should continue with the normal 4px image gap");
  for (let index = 0; index < 2; index++) {
    const group = batchGroups.nth(index);
    await expect(group.locator(".project-gallery__item")).toHaveCount(5);
    const block = group.locator(".project-gallery__sticky-block");
    const sticky = group.locator(".project-gallery__sticky");
    await expect(block.locator(".project-gallery__column .project-gallery__item")).toHaveCount(2);
    await expect(sticky).toHaveCSS("position", "sticky");
    await expect(sticky.locator("img")).toHaveAttribute("src", batchImages[index * 5 + 3].src);
    const bounds = await block.boundingBox();
    const top = bounds.y + await preview.evaluate(() => window.scrollY);
    for (const distance of [40, 200]) {
      await preview.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top - 64 + distance);
      await expect.poll(async () => Math.round((await sticky.boundingBox()).y)).toBe(64);
    }
    await preview.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top + bounds.height - 600 - 64 + 120);
    const stickyEnd = await sticky.boundingBox();
    const blockEnd = await block.boundingBox();
    assert.ok(stickyEnd.y < 64);
    assert.ok(Math.abs(stickyEnd.y + stickyEnd.height - blockEnd.y - blockEnd.height) < 2);
  }
  await preview.setViewportSize({ width: 390, height: 844 });
  await expect(batchGroups.locator(".project-gallery__sticky").first()).toHaveCSS("position", "relative");
  assert.equal(await preview.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);

  // Remove an earlier empty section and preserve the later section's text override.
  const batchIndex = batchCatalog.pages.find((entry) => entry.id === "project.weddings").gallerySections.findIndex((entry) => entry.id === batchId);
  assert.equal((await change([{ op: "setTextOverride", docId: "project.weddings", path: ["gallerySections", String(batchIndex), "title"], kind: "text", value: "Keep this name" }])).status, 200);
  const beforeRemoval = await catalog();
  assert.equal((await change([{ op: "removeGallerySection", docId: "project.portraits", sectionId: batchId }])).status, 404);
  assert.equal((await catalog()).revision, beforeRemoval.revision);
  await page.reload();
  await page.getByRole("button", { name: "Weddings", exact: true }).click();
  await page.getByRole("button", { name: "Images", exact: true }).click();
  const emptySection = page.getByRole("region", { name: "Renamed wedding", exact: true });
  await emptySection.getByRole("button", { name: "Remove section", exact: true }).click();
  await expect(emptySection).toHaveCount(0);
  const keptSection = page.getByRole("region", { name: "Keep this name", exact: true });
  await expect(keptSection.locator("article")).toHaveCount(10);
  assert.equal((await change([{ op: "removeGallerySection", docId: "project.weddings", sectionId: batchId }], beforeRemoval.revision)).status, 409);
  const remaining = await catalog();
  await keptSection.getByRole("button", { name: "Remove section", exact: true }).click();
  await expect(keptSection).toHaveCount(0);
  const afterRemoval = await catalog();
  assert.equal(afterRemoval.pages.find((entry) => entry.id === "project.weddings").gallerySections.some((entry) => [sectionId, batchId].includes(entry.id)), false);
  assert.deepEqual(afterRemoval.images, remaining.images.filter((image) => image.sectionId !== batchId));
  assert.deepEqual(afterRemoval.mediaLibrary, remaining.mediaLibrary);
  const storedOverrides = JSON.parse(await readFile(path.join(copy, "content/page-overrides.json"), "utf8"));
  assert.equal(Object.values(storedOverrides).some((entry) => ["Renamed wedding", "Keep this name"].includes(entry.value)), false);
  await preview.goto(`${base}/work/weddings`);
  await expect.poll(async () => {
    await preview.reload();
    return preview.locator(".project-gallery__item").count();
  }, { timeout: 15000 }).toBe(existingCount);

  const original = JSON.parse(await readFile(path.join(root, "content/projects/weddings.json"), "utf8"));
  assert.equal(original.gallerySections?.some((entry) => entry.id === sectionId) ?? false, false);
  console.log("PASS: section creation UI, photo assignment, validation, revisions, persistence, layouts (1–6 photos), ordered ten-photo batch upload, two five-photo groups with measured sticky pin/release, lightbox, mobile width, title editing, standalone galleries, continuous spacing without headings, section removal with override reindexing, asset retention and removal validation. Original content unchanged.");
} catch (error) {
  console.error(output.slice(-5000));
  throw error;
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    const stopped = new Promise((resolve) => server.once("exit", resolve));
    server.kill("SIGTERM");
    await stopped;
  }
  await rm(copy, { recursive: true, force: true });
}
