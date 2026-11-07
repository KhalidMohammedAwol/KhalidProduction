// Runs mutations only in a disposable copy, never against the author's content.
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import sharp from "sharp";
import { chromium, expect } from "@playwright/test";

const root = process.cwd();
const copy = await mkdtemp(path.join(os.tmpdir(), "category-covers-"));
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
  const existingAssets = JSON.parse(await readFile(path.join(root, "content/media-assets.json"), "utf8"));
  for (const src of new Set(existingAssets.map((asset) => asset.src).filter((src) => src?.startsWith("/uploads/")))) {
    const name = src.slice("/uploads/".length);
    if (path.basename(name) === name) {
      await symlink(path.join(root, "public/uploads", name), path.join(copy, "public/uploads", name));
    }
  }
  server = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "dev", "-H", "127.0.0.1", "-p", String(port)], {
    cwd: copy, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"],
  });
  server.stdout.on("data", (chunk) => { output += chunk; });
  server.stderr.on("data", (chunk) => { output += chunk; });
  const catalog = async () => {
    let data;
    await expect.poll(async () => {
      // Next development compilation can briefly reject requests during JSON hot reload.
      const response = await fetch(`${base}/api/update-tool/catalog`);
      if (response.ok) data = await response.json();
      return response.status;
    }, { timeout: 10000 }).toBe(200);
    return data;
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
  const originalPortraits = await readFile(path.join(root, "content/projects/portraits.json"), "utf8");
  for (const entry of before.pages.filter((entry) => ["project", "post"].includes(entry.kind))) {
    assert.ok(entry.cover?.src, `${entry.id} must expose its current cover`);
    assert.equal(entry.cover.coverDocId, entry.id);
  }
  const imageAsset = before.mediaLibrary[0];
  assert.equal((await change([{ op: "setCoverAsset", docId: "home", assetId: imageAsset.id }])).status, 400);
  assert.equal((await change([{ op: "setCoverAsset", docId: "project.portraits", assetId: "missing" }])).status, 404);
  assert.equal((await catalog()).revision, before.revision);

  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await page.goto(`${base}/update-tool`);
  await page.getByRole("button", { name: "Portraits", exact: true }).click();
  const coverPanel = page.getByRole("region", { name: "Cover photo", exact: true });
  const oldCover = before.pages.find((entry) => entry.id === "project.portraits").cover;
  await expect(coverPanel.locator("img")).toHaveAttribute("src", oldCover.src);
  await coverPanel.getByRole("button", { name: "Change cover photo", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Change cover photo", exact: true });
  await dialog.getByLabel("Upload a new image", { exact: true }).setInputFiles({
    name: "portraits-cover.png", mimeType: "image/png",
    buffer: await sharp({ create: { width: 900, height: 600, channels: 3, background: { r: 70, g: 110, b: 150 } } }).png().toBuffer(),
  });
  await dialog.getByRole("button", { name: "Save cover photo", exact: true }).click();
  await expect(dialog).toHaveCount(0, { timeout: 30000 });
  const saved = await catalog();
  const newCover = saved.pages.find((entry) => entry.id === "project.portraits").cover;
  assert.notEqual(newCover.src, oldCover.src);
  assert.equal(newCover.width, 900);
  assert.equal(newCover.height, 600);
  assert.deepEqual(saved.images, before.images, "Changing a cover must not change any gallery placements");
  await expect(coverPanel.locator("img")).toHaveAttribute("src", newCover.src);
  await page.getByRole("button", { name: "Images", exact: true }).click();
  await expect(coverPanel).toBeVisible();
  assert.equal((await change([{ op: "setCoverAsset", docId: "project.portraits", assetId: imageAsset.id }], before.revision)).status, 409);

  const preview = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await preview.emulateMedia({ reducedMotion: "reduce" });
  for (const [route, selector] of [
    ["/", '.selected-work a[href="/work/portraits"] img'],
    ["/work", '.work-list a[href="/work/portraits"] img'],
    ["/work/portraits", ".project-hero__media img"],
  ]) {
    await preview.goto(`${base}${route}`);
    await expect.poll(async () => {
      await preview.reload();
      return preview.locator(selector).getAttribute("src");
    }, { timeout: 15000 }).toBe(newCover.src);
  }
  await preview.goto(`${base}/work`);
  await preview.locator('.work-showcase__index a[href="/work/portraits"]').focus();
  await expect(preview.locator(".work-showcase__background")).toHaveAttribute("src", newCover.src);

  // Existing library selection works too, using the same cover-specific dialog.
  await coverPanel.getByRole("button", { name: "Change cover photo", exact: true }).click();
  await dialog.locator("button").filter({ has: page.getByRole("img", { name: imageAsset.id, exact: true }) }).click();
  await dialog.getByRole("button", { name: "Save cover photo", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(coverPanel.locator("img")).toHaveAttribute("src", imageAsset.src);

  // Cropping a cover persists and reaches both Home and Work.
  assert.equal((await change([{ op: "setCoverAsset", docId: "project.portraits", assetId: newCover.assetId, position: "25% 75%" }])).status, 200);
  for (const [route, selector] of [
    ["/", '.selected-work a[href="/work/portraits"] img'],
    ["/work", '.work-list a[href="/work/portraits"] img'],
  ]) {
    await preview.goto(`${base}${route}`);
    await expect.poll(async () => {
      await preview.reload();
      return preview.locator(selector).evaluate((image) => image.style.objectPosition);
    }, { timeout: 15000 }).toBe("25% 75%");
    await expect(preview.locator(selector)).toHaveAttribute("src", newCover.src);
  }

  // Video-category and standalone-gallery covers use the same persisted contract.
  const post = before.pages.find((entry) => entry.kind === "post");
  for (const docId of ["project.videos", post.id]) {
    assert.equal((await change([{ op: "setCoverAsset", docId, assetId: newCover.assetId }])).status, 200);
    assert.equal((await catalog()).pages.find((entry) => entry.id === docId).cover.src, newCover.src);
  }
  await preview.goto(`${base}${post.route}`);
  await expect(preview.locator(".article-hero__cover img")).toHaveAttribute("src", newCover.src);
  const final = await catalog();
  assert.deepEqual(final.images, before.images);
  for (const doc of before.pages.filter((entry) => entry.cover && !["project.portraits", "project.videos", post.id].includes(entry.id))) {
    assert.deepEqual(final.pages.find((entry) => entry.id === doc.id).cover, doc.cover);
  }
  // Single-image removal is available for original project photos, not just new shoots.
  await page.reload();
  await page.getByRole("button", { name: "Portraits", exact: true }).click();
  await page.getByRole("button", { name: "Images", exact: true }).click();
  const beforeDelete = await catalog();
  const portraitPhotos = beforeDelete.images.filter((image) => image.route === "/work/portraits");
  const target = portraitPhotos.find((image) => !image.sectionId);
  assert.ok(target);
  const existingGallery = page.getByRole("region", { name: "Existing gallery", exact: true });
  await existingGallery.locator("article").first().getByRole("button", { name: "Remove photo", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(portraitPhotos.length - 1);
  const afterDelete = await catalog();
  assert.deepEqual(afterDelete.images, beforeDelete.images.filter((image) => image.occurrenceId !== target.occurrenceId));
  assert.deepEqual(afterDelete.mediaLibrary, beforeDelete.mediaLibrary);
  assert.deepEqual(afterDelete.pages.find((entry) => entry.id === "project.portraits").cover, beforeDelete.pages.find((entry) => entry.id === "project.portraits").cover);

  // Removing the final photo must leave the gallery empty instead of reviving template photos.
  for (const doc of [beforeDelete.pages.find((entry) => entry.id === "project.portraits"), post]) {
    const remainingPhotos = (await catalog()).images.filter((image) => image.route === doc.route);
    if (remainingPhotos.length) {
      assert.equal((await change(remainingPhotos.map((image) => ({ op: "removeGalleryOccurrence", occurrenceId: image.occurrenceId })))).status, 200);
    }
    await preview.goto(`${base}${doc.route}`);
    await expect.poll(async () => {
      await preview.reload();
      return preview.locator(".project-gallery__item").count();
    }, { timeout: 15000 }).toBe(0);
    const coverSelector = doc.kind === "post" ? ".article-hero__cover img" : ".project-hero__media img";
    await expect(preview.locator(coverSelector)).toHaveAttribute("src", newCover.src);
  }
  assert.equal(await readFile(path.join(root, "content/projects/portraits.json"), "utf8"), originalPortraits);
  console.log("PASS: cover controls, upload and library selection, crop persistence, Home cards, Work cards and category preview, project header, video and gallery covers, validation, stale-write rejection unchanged gallery placements during cover edits, individual photo removal, and empty-gallery persistence. Original content unchanged.");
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
