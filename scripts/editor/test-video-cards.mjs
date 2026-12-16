// Mutates only a disposable copy so existing card edits stay untouched.
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, symlink } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { chromium, expect } from "@playwright/test";

const root = process.cwd();
const copy = await mkdtemp(path.join(os.tmpdir(), "video-cards-"));
const port = 30000 + Math.floor(Math.random() * 20000);
const base = `http://127.0.0.1:${port}`;
let server;
let browser;
let output = "";
const originalFiles = new Map();

try {
  for (const name of [
    "app",
    "components",
    "content",
    "lib",
    "styles",
    "package.json",
    "tsconfig.json",
    "next-env.d.ts",
    "next.config.mjs",
    "postcss.config.mjs",
  ]) {
    await cp(path.join(root, name), path.join(copy, name), {
      recursive: true,
      filter: (source) =>
        ![".editor", ".contact-submissions"].includes(path.basename(source)),
    });
  }
  await symlink(path.join(root, "node_modules"), path.join(copy, "node_modules"));
  await mkdir(path.join(copy, "public/uploads"), { recursive: true });
  await symlink(path.join(root, "public/assets"), path.join(copy, "public/assets"));

  for (const file of [
    "content/projects/videos.json",
    "content/page-overrides.json",
    "content/media-occurrences.json",
  ]) {
    originalFiles.set(file, await readFile(path.join(root, file), "utf8"));
  }

  server = spawn(
    process.execPath,
    [path.join(root, "node_modules/next/dist/bin/next"), "dev", "-H", "127.0.0.1", "-p", String(port)],
    {
      cwd: copy,
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  server.stdout.on("data", (chunk) => { output += chunk; });
  server.stderr.on("data", (chunk) => { output += chunk; });

  const catalog = async () => {
    const response = await fetch(`${base}/api/update-tool/catalog`);
    assert.equal(response.status, 200);
    return response.json();
  };
  const started = Date.now();
  let initial;
  while (Date.now() - started < 60000) {
    if (server.exitCode !== null) throw new Error(output);
    try {
      initial = await catalog();
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  assert.ok(initial, `Development server did not start:\n${output.slice(-5000)}`);

  const change = async (operations, revision) => {
    const response = await fetch(`${base}/api/update-tool/changes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        revision: revision ?? (await catalog()).revision,
        operations,
      }),
    });
    return { status: response.status, body: await response.json() };
  };
  const originalCards = initial.pages.find((page) => page.id === "project.videos").videoCards;
  const initialOverrides = JSON.parse(await readFile(path.join(copy, "content/page-overrides.json"), "utf8"));
  const firstCover = initial.images.find(
    (image) => image.route === "/work/videos" && image.slotId === "videos-g001",
  );
  assert.ok(firstCover);
  const startingAsset = initial.mediaLibrary[0];
  const replacementAsset = initial.mediaLibrary.find((asset) => asset.id !== startingAsset.id);
  assert.ok(replacementAsset, "A second image is needed to verify cover replacement");

  browser = await chromium.launch();
  const editor = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await editor.goto(`${base}/update-tool`);
  await editor.getByRole("button", { name: "Videos", exact: true }).first().click();
  await editor.getByRole("button", { name: "Videos", exact: true }).last().click();
  for (const [count, title] of [
    [originalCards.length + 1, "First UI-created video"],
    [originalCards.length + 2, "Second UI-created video"],
  ]) {
    await editor.getByLabel("Title", { exact: true }).last().fill(title);
    await editor.getByLabel("YouTube or Vimeo URL", { exact: true }).fill("https://youtu.be/abcd1234");
    await editor.getByRole("button", { name: "Add video card", exact: true }).click();
    await expect(editor.getByRole("heading", { name: `Video cards (${count}/20)` })).toBeVisible();
    await expect(editor.getByRole("heading", { name: `Video ${count}: ${title}` })).toBeVisible();
  }
  for (let count = originalCards.length + 2; count < 20; count += 1) {
    await editor.getByLabel("Title", { exact: true }).last().fill(`Limit test video ${count + 1}`);
    await editor.getByRole("button", { name: "Add video card", exact: true }).click();
    await expect(editor.getByRole("heading", { name: `Video cards (${count + 1}/20)` })).toBeVisible();
  }
  await expect(editor.getByRole("button", { name: "Add video card", exact: true })).toHaveCount(0);
  await expect(editor.getByText("Maximum reached. Remove a card before adding another.")).toBeVisible();
  await editor.getByRole("button", { name: "Remove video card", exact: true }).last().click();
  await expect(editor.getByRole("heading", { name: "Video cards (19/20)" })).toBeVisible();
  await editor.getByLabel("Title", { exact: true }).last().fill("Replacement UI-created video");
  await editor.getByRole("button", { name: "Add video card", exact: true }).click();
  await expect(editor.getByRole("heading", { name: "Video cards (20/20)" })).toBeVisible();
  for (let count = 20; count > originalCards.length; count -= 1) {
    await editor.getByRole("button", { name: "Remove video card", exact: true }).last().click();
    await expect(editor.getByRole("heading", { name: `Video cards (${count - 1}/20)` })).toBeVisible();
  }
  assert.equal((await catalog()).pages.find((page) => page.id === "project.videos").videoCards.length, originalCards.length);

  const added = await change([{
    op: "createVideoCard",
    title: "Test card",
    href: "https://youtu.be/abcd1234",
    assetId: startingAsset.id,
  }]);
  assert.equal(added.status, 200);
  const createdId = added.body.affected[0];
  let current = await catalog();
  let videoPage = current.pages.find((page) => page.id === "project.videos");
  assert.equal(videoPage.videoCards.length, originalCards.length + 1);
  const created = videoPage.videoCards.at(-1);
  assert.equal(created.id, createdId);
  const occurrenceId = `project:videos:gallery:${created.id}`;
  assert.equal(current.images.find((image) => image.occurrenceId === occurrenceId).assetId, startingAsset.id);

  assert.equal((await change([{
    op: "assignAssetToOccurrence",
    occurrenceId,
    assetId: replacementAsset.id,
  }])).status, 200);
  current = await catalog();
  assert.equal(current.images.find((image) => image.occurrenceId === occurrenceId).assetId, replacementAsset.id);

  const addedIndex = originalCards.length;
  assert.equal((await change([
    {
      op: "setTextOverride",
      docId: "project.videos",
      path: ["videoCards", String(addedIndex), "title"],
      kind: "text",
      value: "Edited test card",
    },
    {
      op: "setTextOverride",
      docId: "project.videos",
      path: ["videoCards", String(addedIndex), "href"],
      kind: "uri",
      value: "https://vimeo.com/987654",
    },
  ])).status, 200);

  assert.equal((await change([{ op: "removeVideoCard", cardId: originalCards[0].id }])).status, 200);
  current = await catalog();
  videoPage = current.pages.find((page) => page.id === "project.videos");
  assert.deepEqual(videoPage.videoCards.map((card) => card.id), [
    ...originalCards.slice(1).map((card) => card.id),
    createdId,
  ]);
  const overrides = JSON.parse(await readFile(path.join(copy, "content/page-overrides.json"), "utf8"));
  for (const property of ["title", "href"]) {
    const originalOverride = initialOverrides[`project.videos.videoCards.1.${property}`];
    const shiftedOverride = overrides[`project.videos.videoCards.0.${property}`];
    assert.deepEqual(shiftedOverride, originalOverride);
  }
  assert.equal(overrides[`project.videos.videoCards.${addedIndex - 1}.title`].value, "Edited test card");
  assert.equal(overrides[`project.videos.videoCards.${addedIndex - 1}.href`].value, "https://vimeo.com/987654");
  assert.equal(current.images.some((image) => image.slotId === "videos-g001"), false);
  assert.equal(current.images.find((image) => image.occurrenceId === occurrenceId).assetId, replacementAsset.id);

  assert.equal((await change([{ op: "removeVideoCard", cardId: createdId }])).status, 200);
  current = await catalog();
  videoPage = current.pages.find((page) => page.id === "project.videos");
  assert.deepEqual(
    videoPage.videoCards.map((card) => card.id),
    originalCards.slice(1).map((card) => card.id),
  );
  assert.equal(current.images.some((image) => image.occurrenceId === occurrenceId), false);
  assert.ok(current.mediaLibrary.some((asset) => asset.id === replacementAsset.id));
  assert.equal((await change([{ op: "createVideoCard", title: "", href: "", assetId: startingAsset.id }])).status, 400);
  assert.equal((await change([{ op: "createVideoCard", title: "Invalid cover", href: "", assetId: "missing" }])).status, 404);

  for (let count = videoPage.videoCards.length; count < 20; count += 1) {
    assert.equal((await change([{
      op: "createVideoCard",
      title: `Limit test ${count}`,
      href: "",
      assetId: startingAsset.id,
    }])).status, 200);
  }
  current = await catalog();
  videoPage = current.pages.find((page) => page.id === "project.videos");
  assert.equal(videoPage.videoCards.length, 20);
  assert.equal((await change([{
    op: "createVideoCard",
    title: "Over limit",
    href: "",
    assetId: startingAsset.id,
  }])).status, 400);

  assert.equal((await change([{
    op: "removeVideoCard",
    cardId: videoPage.videoCards[0].id,
  }])).status, 200);
  assert.equal((await change([{
    op: "createVideoCard",
    title: "Replacement card",
    href: "",
    assetId: startingAsset.id,
  }])).status, 200);
  current = await catalog();
  assert.equal(current.pages.find((page) => page.id === "project.videos").videoCards.length, 20);

  for (const [file, original] of originalFiles) {
    assert.equal(await readFile(path.join(root, file), "utf8"), original);
  }
  console.log("PASS: create/remove video cards up to the 20-card limit, assign per-card covers, keep overrides aligned after removal, validate input, and leave author content unchanged.");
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
