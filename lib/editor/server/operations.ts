import { randomUUID } from "crypto";
import path from "path";
import type { Asset } from "../../../content/types";
import { MAX_VIDEO_CARDS } from "../../../content/video-types";
import type { ImageOccurrence, MediaAsset, PageOverrides } from "../../../content/editor-types";
import { CONTENT_DOCS, classifyField } from "../registry";
import {
  backupFile,
  computeRevision,
  EditorError,
  readEditableJson,
  writeJsonAtomic,
} from "./store";

export type ChangeOperation =
  | { op: "setGalleryVisibility"; slug: string; visible: boolean }
  | { op: "setImageAsset"; docId: string; path: string[]; assetId: string }
  | { op: "setCoverAsset"; docId: string; assetId: string; position?: string }
  | { op: "createVideoCard"; title: string; href: string; assetId: string }
  | { op: "removeVideoCard"; cardId: string }
  | { op: "createGallerySection"; docId: string; title: string }
  | { op: "removeGallerySection"; docId: string; sectionId: string }
  | { op: "createGalleryOccurrence"; docId: string; sectionId?: string; assetId: string; position?: string }
  | {
      op: "setTextOverride";
      docId: string;
      path: string[];
      kind: string;
      value: string;
    }
  | { op: "setSharedText"; docId: string; path: string[]; value: string }
  | { op: "resetTextOverride"; docId: string; path: string[] }
  | {
      op: "assignAssetToOccurrence";
      occurrenceId: string;
      assetId: string;
      position?: string;
    }
  | {
      op: "createPostGalleryOccurrence";
      slug: string;
      assetId: string;
      position?: string;
    }
  | { op: "removeGalleryOccurrence"; occurrenceId: string };

async function applyCoverAsset(
  docId: string,
  assetId: string,
  position: string | undefined,
  revision: string,
) {
  const { doc, document } = await loadCanonical(docId);
  if (!["project", "post"].includes(doc.kind) || !document.cover) {
    throw new EditorError(400, "This page does not have an editable cover photo");
  }
  const assets = await readEditableJson<MediaAsset[]>("content/media-assets.json");
  const asset = assets.find((entry) => entry.id === assetId && entry.kind === "image" && entry.src);
  if (!asset) throw new EditorError(404, "Unknown image asset");
  const previous = document.cover as Asset;
  document.cover = {
    src: asset.src,
    alt: previous.alt,
    width: asset.width,
    height: asset.height,
    position: position ?? "50% 50%",
  };
  const file = path.posix.join("content", doc.path);
  await backupFile(file, revision);
  await writeJsonAtomic(file, document);
  return `${doc.id}.cover`;
}

async function loadGalleryDocument(docId: string) {
  const loaded = await loadCanonical(docId);
  if (!["project", "post"].includes(loaded.doc.kind) || docId === "project.videos") {
    throw new EditorError(400, "This page does not support photoshoot sections");
  }
  return loaded;
}

async function applyCreateGallerySection(docId: string, title: string, revision: string) {
  if (typeof title !== "string" || !title.trim() || title.trim().length > 120) {
    throw new EditorError(400, "Enter a photoshoot name of 1–120 characters");
  }
  const { doc, document } = await loadGalleryDocument(docId);
  const sections = (document.gallerySections ?? []) as { id: string; title: string }[];
  const id = `shoot-${randomUUID()}`;
  document.gallerySections = [...sections, { id, title: title.trim() }];
  const file = path.posix.join("content", doc.path);
  await backupFile(file, revision);
  await writeJsonAtomic(file, document);
  return id;
}

async function applyCreateVideoCard(
  title: string,
  href: string,
  assetId: string,
  revision: string,
) {
  if (typeof title !== "string" || !title.trim() || title.trim().length > 120) {
    throw new EditorError(400, "Enter a video title of 1–120 characters");
  }
  if (typeof href !== "string" || href.length > 2048) {
    throw new EditorError(400, "Video links must be 2048 characters or fewer");
  }

  const { doc, document } = await loadCanonical("project.videos");
  const cards = getVideoCards(document);
  if (cards.length >= MAX_VIDEO_CARDS) {
    throw new EditorError(400, `A maximum of ${MAX_VIDEO_CARDS} video cards is allowed`);
  }
  const assets = await readEditableJson<MediaAsset[]>("content/media-assets.json");
  const asset = assets.find(
    (entry) => entry.id === assetId && entry.kind === "image" && entry.src,
  );
  if (!asset) throw new EditorError(404, "Choose an image from the media library");

  const occurrences = await readEditableJson<Record<string, ImageOccurrence>>(
    "content/media-occurrences.json",
  );
  const id = `video-${randomUUID()}`;
  const coverSlot = id;
  const occurrenceId = `project:videos:gallery:${coverSlot}`;
  cards.push({ id, title: title.trim(), href: href.trim(), coverSlot });
  document.videoCards = cards;
  occurrences[occurrenceId] = {
    id: occurrenceId,
    assetId: asset.id,
    alt: "",
    position: "50% 50%",
  };

  const file = path.posix.join("content", doc.path);
  await backupFile(file, revision);
  await backupFile("content/media-occurrences.json", revision);
  await writeJsonAtomic(file, document);
  await writeJsonAtomic("content/media-occurrences.json", occurrences);
  return id;
}

async function applyRemoveVideoCard(cardId: string, revision: string) {
  if (typeof cardId !== "string" || !cardId) {
    throw new EditorError(400, "Choose a video card to remove");
  }
  const { doc, document } = await loadCanonical("project.videos");
  const cards = getVideoCards(document);
  const index = cards.findIndex((card) => card.id === cardId);
  if (index < 0) throw new EditorError(404, "Unknown video card");

  const [removed] = cards.splice(index, 1);
  document.videoCards = cards;
  const occurrences = await readEditableJson<Record<string, ImageOccurrence>>(
    "content/media-occurrences.json",
  );
  if (!cards.some((card) => card.coverSlot === removed.coverSlot)) {
    delete occurrences[`project:videos:gallery:${removed.coverSlot}`];
  }

  const overrides = await readEditableJson<PageOverrides>("content/page-overrides.json");
  const overridePrefix = `${doc.id}.videoCards.`;
  const nextOverrides: PageOverrides = {};
  for (const [key, value] of Object.entries(overrides)) {
    if (!key.startsWith(overridePrefix)) {
      nextOverrides[key] = value;
      continue;
    }
    const match = key.slice(overridePrefix.length).match(/^(\d+)(\..+)$/);
    if (!match) {
      nextOverrides[key] = value;
      continue;
    }
    const oldIndex = Number(match[1]);
    if (oldIndex === index) continue;
    const newIndex = oldIndex > index ? oldIndex - 1 : oldIndex;
    nextOverrides[`${overridePrefix}${newIndex}${match[2]}`] = value;
  }

  const file = path.posix.join("content", doc.path);
  await backupFile(file, revision);
  await backupFile("content/media-occurrences.json", revision);
  await backupFile("content/page-overrides.json", revision);
  await writeJsonAtomic(file, document);
  await writeJsonAtomic("content/media-occurrences.json", occurrences);
  await writeJsonAtomic("content/page-overrides.json", nextOverrides);
  return cardId;
}

async function applyRemoveGallerySection(docId: string, sectionId: string, revision: string) {
  const { doc, document } = await loadGalleryDocument(docId);
  const sections = (document.gallerySections ?? []) as { id: string; title: string }[];
  const index = sections.findIndex((section) => section.id === sectionId);
  if (index < 0) throw new EditorError(404, "Unknown photoshoot section on this page");

  const occurrences = await readEditableJson<Record<string, ImageOccurrence>>("content/media-occurrences.json");
  const overrides = await readEditableJson<PageOverrides>("content/page-overrides.json");
  const slug = doc.id.slice(doc.id.indexOf(".") + 1);
  const occurrencePrefix = `${doc.kind}:${slug}:gallery:`;
  const nextOccurrences = Object.fromEntries(Object.entries(occurrences).filter(([id, occurrence]) =>
    !(id.startsWith(occurrencePrefix) && occurrence.sectionId === sectionId),
  ));

  // Overrides use array indices; keep later sections' edits attached to their section.
  const overridePrefix = `${doc.id}.gallerySections.`;
  const nextOverrides: PageOverrides = {};
  for (const [key, value] of Object.entries(overrides)) {
    if (!key.startsWith(overridePrefix)) {
      nextOverrides[key] = value;
      continue;
    }
    const match = key.slice(overridePrefix.length).match(/^(\d+)(\..+)$/);
    if (!match) {
      nextOverrides[key] = value;
      continue;
    }
    const oldIndex = Number(match[1]);
    if (oldIndex === index) continue;
    const newIndex = oldIndex > index ? oldIndex - 1 : oldIndex;
    nextOverrides[`${overridePrefix}${newIndex}${match[2]}`] = value;
  }

  const file = path.posix.join("content", doc.path);
  await backupFile(file, revision);
  await backupFile("content/media-occurrences.json", revision);
  await backupFile("content/page-overrides.json", revision);
  await writeJsonAtomic(file, { ...document, galleryManaged: true, gallerySections: sections.filter((_, entryIndex) => entryIndex !== index) });
  await writeJsonAtomic("content/media-occurrences.json", nextOccurrences);
  await writeJsonAtomic("content/page-overrides.json", nextOverrides);
  return sectionId;
}

async function applyCreateGalleryOccurrence(
  operation: Extract<ChangeOperation, { op: "createGalleryOccurrence" }>,
  revision: string,
) {
  const { doc, document } = await loadGalleryDocument(operation.docId);
  const sections = (document.gallerySections ?? []) as { id: string }[];
  if (operation.sectionId !== undefined && !sections.some((section) => section.id === operation.sectionId)) {
    throw new EditorError(400, "Unknown photoshoot section on this page");
  }
  const assets = await readEditableJson<MediaAsset[]>("content/media-assets.json");
  if (!assets.some((asset) => asset.id === operation.assetId && asset.kind === "image")) {
    throw new EditorError(404, "Unknown image asset");
  }
  const occurrences = await readEditableJson<Record<string, ImageOccurrence>>("content/media-occurrences.json");
  const slug = doc.id.slice(doc.id.indexOf(".") + 1);
  const prefix = `${doc.kind}:${slug}:gallery:${slug}-g`;
  const numbers = Object.keys(occurrences).filter((id) => id.startsWith(prefix)).map((id) => Number(id.slice(prefix.length))).filter(Number.isFinite);
  const id = `${prefix}${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
  occurrences[id] = {
    id, assetId: operation.assetId, alt: "", sectionId: operation.sectionId,
    position: operation.position,
  };
  await backupFile("content/media-occurrences.json", revision);
  await writeJsonAtomic("content/media-occurrences.json", occurrences);
  return id;
}

const MEDIA_ROOT_KEYS = new Set(["cover", "gallery", "image", "portrait", "art"]);

interface VideoCardEntry {
  id: string;
  title: string;
  href: string;
  coverSlot: string;
}

function getVideoCards(document: Record<string, unknown>): VideoCardEntry[] {
  if (document.videoCards === undefined) return [];
  if (!Array.isArray(document.videoCards)) {
    throw new EditorError(400, "Video card content is invalid");
  }
  return document.videoCards as VideoCardEntry[];
}

function validateSegments(segments: string[]): void {
  for (const segment of segments) {
    if (
      segment === "__proto__" ||
      segment === "prototype" ||
      segment === "constructor" ||
      segment.includes("\0")
    ) {
      throw new EditorError(400, "Invalid content path");
    }
  }
}

function resolvePath(document: unknown, segments: string[]): unknown {
  let current = document;
  for (const segment of segments) {
    if (current == null || typeof current !== "object") {
      throw new EditorError(400, "Content path does not exist");
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

function setPath(document: unknown, segments: string[], value: string): void {
  validateSegments(segments);
  let current = document as Record<string, unknown>;
  for (let index = 0; index < segments.length - 1; index += 1) {
    const segment = segments[index];
    const next = current[segment];
    if (next == null || typeof next !== "object") {
      current[segment] = {};
    }
    current = current[segment] as Record<string, unknown>;
  }
  current[segments[segments.length - 1]] = value;
}

function getDocDef(docId: string) {
  const doc = CONTENT_DOCS.find((entry) => entry.id === docId);
  if (!doc) throw new EditorError(400, `Unknown document "${docId}"`);
  return doc;
}

async function loadCanonical(docId: string) {
  const doc = getDocDef(docId);
  return {
    doc,
    document: await readEditableJson<Record<string, unknown>>(
      path.posix.join("content", doc.path),
    ),
  };
}

function assertEditableTextValue(
  docId: string,
  segments: string[],
  value: unknown,
): void {
  if (typeof value !== "string") {
    throw new EditorError(400, "Target is not a text field");
  }
  if (segments.some((segment) => MEDIA_ROOT_KEYS.has(segment))) {
    throw new EditorError(400, "Image fields are edited from the image tab");
  }
  const classified = classifyField(segments, value);
  if (!classified || !classified.editable) {
    throw new EditorError(400, `Field "${docId}.${segments.join(".")}" is not editable`);
  }
}

async function applyTextOverride(
  docId: string,
  segments: string[],
  kind: string,
  value: string,
  revisionBefore: string,
): Promise<string> {
  const { doc, document } = await loadCanonical(docId);
  const current = resolvePath(document, segments);
  assertEditableTextValue(doc.id, segments, current);

  const id = [doc.id, ...segments].join(".");
  const overrides = await readEditableJson<PageOverrides>("content/page-overrides.json");
  overrides[id] = {
    kind: (kind as PageOverrides[string]["kind"]) || "text",
    value,
  };
  await backupFile("content/page-overrides.json", revisionBefore);
  await writeJsonAtomic("content/page-overrides.json", overrides);
  return id;
}

async function applySharedText(
  docId: string,
  segments: string[],
  value: string,
  revisionBefore: string,
): Promise<string> {
  const { doc, document } = await loadCanonical(docId);
  const current = resolvePath(document, segments);
  assertEditableTextValue(doc.id, segments, current);
  setPath(document, segments, value);
  const relPath = path.posix.join("content", doc.path);
  await backupFile(relPath, revisionBefore);
  await writeJsonAtomic(relPath, document);
  return [doc.id, ...segments].join(".");
}

async function applyResetOverride(
  docId: string,
  segments: string[],
  revisionBefore: string,
): Promise<string> {
  const doc = getDocDef(docId);
  const id = [doc.id, ...segments].join(".");
  const overrides = await readEditableJson<PageOverrides>("content/page-overrides.json");
  if (!(id in overrides)) {
    throw new EditorError(404, `No override exists for "${id}"`);
  }
  delete overrides[id];
  await backupFile("content/page-overrides.json", revisionBefore);
  await writeJsonAtomic("content/page-overrides.json", overrides);
  return id;
}

async function applyAssetAssignment(
  occurrenceId: string,
  assetId: string,
  position: string | undefined,
  revisionBefore: string,
): Promise<string> {
  const occurrences = await readEditableJson<Record<string, ImageOccurrence>>(
    "content/media-occurrences.json",
  );
  const occurrence = occurrences[occurrenceId];
  if (!occurrence) {
    throw new EditorError(404, `Unknown occurrence "${occurrenceId}"`);
  }

  const assets = await readEditableJson<MediaAsset[]>("content/media-assets.json");
  const asset = assets.find((entry) => entry.id === assetId);
  if (!asset || asset.kind !== "image") {
    throw new EditorError(404, `Unknown image asset "${assetId}"`);
  }

  occurrence.assetId = assetId;
  delete occurrence.linkGroupId;
  if (position !== undefined) {
    occurrence.position = position;
  }
  await backupFile("content/media-occurrences.json", revisionBefore);
  await writeJsonAtomic("content/media-occurrences.json", occurrences);
  return occurrenceId;
}

async function applyImageAsset(
  docId: string,
  segments: string[],
  assetId: string,
  revisionBefore: string,
): Promise<string> {
  if (docId !== "home" || !segments.length || !["image", "portrait"].includes(segments.at(-1) ?? "")) {
    throw new EditorError(400, "Only homepage image placements can be changed here");
  }
  const { doc, document } = await loadCanonical(docId);
  const current = resolvePath(document, segments);
  const assets = await readEditableJson<MediaAsset[]>("content/media-assets.json");
  const asset = assets.find((entry) => entry.id === assetId && entry.kind === "image" && entry.src);
  if (!asset) throw new EditorError(404, "Unknown image asset");

  if (typeof current === "string") {
    setPath(document, segments, asset.src!);
  } else if (current && typeof current === "object" && "src" in current) {
    const image = current as Record<string, unknown>;
    image.src = asset.src;
    image.width = asset.width;
    image.height = asset.height;
  } else {
    throw new EditorError(400, "Target is not an editable image");
  }

  const file = path.posix.join("content", doc.path);
  await backupFile(file, revisionBefore);
  await writeJsonAtomic(file, document);
  return [doc.id, ...segments].join(".");
}

async function applyCreatePostGalleryOccurrence(
  slug: string,
  assetId: string,
  position: string | undefined,
  revisionBefore: string,
): Promise<string> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new EditorError(400, "Invalid gallery slug");
  }
  const doc = CONTENT_DOCS.find(
    (entry) => entry.kind === "post" && entry.id === `post.${slug}`,
  );
  if (!doc) {
    throw new EditorError(404, `Unknown gallery "${slug}"`);
  }
  await readEditableJson(path.posix.join("content", doc.path));

  const assets = await readEditableJson<MediaAsset[]>("content/media-assets.json");
  const asset = assets.find((entry) => entry.id === assetId && entry.kind === "image");
  if (!asset) {
    throw new EditorError(404, `Unknown image asset "${assetId}"`);
  }

  const occurrences = await readEditableJson<Record<string, ImageOccurrence>>(
    "content/media-occurrences.json",
  );
  const prefix = `post:${slug}:gallery:${slug}-g`;
  let maxNumber = 0;
  for (const id of Object.keys(occurrences)) {
    if (!id.startsWith(prefix)) continue;
    const suffix = id.slice(prefix.length);
    const number = Number.parseInt(suffix, 10);
    if (Number.isFinite(number) && number > maxNumber) maxNumber = number;
  }

  const slotId = `${slug}-g${String(maxNumber + 1).padStart(3, "0")}`;
  const occurrenceId = `post:${slug}:gallery:${slotId}`;
  const occurrence: ImageOccurrence = { id: occurrenceId, assetId, alt: "" };
  if (position !== undefined) occurrence.position = position;
  occurrences[occurrenceId] = occurrence;

  await backupFile("content/media-occurrences.json", revisionBefore);
  await writeJsonAtomic("content/media-occurrences.json", occurrences);
  return occurrenceId;
}

async function applyRemoveGalleryOccurrence(
  occurrenceId: string,
  revisionBefore: string,
): Promise<string> {
  validateSegments([occurrenceId]);
  const occurrences = await readEditableJson<Record<string, ImageOccurrence>>(
    "content/media-occurrences.json",
  );
  if (!(occurrenceId in occurrences)) {
    throw new EditorError(404, `Unknown occurrence "${occurrenceId}"`);
  }
  const match = occurrenceId.match(/^(project|post):([a-z0-9-]+):gallery:/);
  if (!match) throw new EditorError(400, "Only gallery photos can be removed here");
  const { doc, document } = await loadCanonical(`${match[1]}.${match[2]}`);
  delete occurrences[occurrenceId];
  if (!Object.keys(occurrences).some((id) => id.startsWith(match[0]))) {
    // An intentionally emptied gallery must not repopulate from template images.
    const file = path.posix.join("content", doc.path);
    await backupFile(file, revisionBefore);
    await writeJsonAtomic(file, { ...document, galleryManaged: true });
  }
  await backupFile("content/media-occurrences.json", revisionBefore);
  await writeJsonAtomic("content/media-occurrences.json", occurrences);
  return occurrenceId;
}

export async function applyChanges(
  revision: string,
  operations: ChangeOperation[],
): Promise<{ revision: string; affected: string[] }> {
  const current = await computeRevision();
  if (current !== revision) {
    throw new EditorError(409, "Content changed in another tab; reload and try again");
  }
  if (!Array.isArray(operations) || operations.length === 0) {
    throw new EditorError(400, "No operations provided");
  }

  const affected: string[] = [];
  for (const operation of operations) {
    if (operation.op === "setGalleryVisibility") {
      const projectSlug = operation.slug.startsWith("project:") ? operation.slug.slice(8) : null;
      const slug = projectSlug ?? operation.slug;
      const post = !projectSlug && CONTENT_DOCS.some((doc) => doc.kind === "post" && doc.id === `post.${slug}`);
      const project = projectSlug !== null && CONTENT_DOCS.some((doc) => doc.kind === "project" && doc.id === `project.${slug}`);
      if (!post && !project) throw new EditorError(404, "Unknown page");
      const visibilityId = project ? `project:${slug}` : slug;
      const hidden = await readEditableJson<string[]>("content/gallery-visibility.json");
      const next = new Set(hidden);
      if (operation.visible) next.delete(visibilityId); else next.add(visibilityId);
      await backupFile("content/gallery-visibility.json", current);
      await writeJsonAtomic("content/gallery-visibility.json", [...next]);
      affected.push(operation.slug);
    } else if (operation.op === "setImageAsset") {
      affected.push(await applyImageAsset(operation.docId, operation.path, operation.assetId, current));
    } else if (operation.op === "setCoverAsset") {
      affected.push(await applyCoverAsset(operation.docId, operation.assetId, operation.position, current));
    } else if (operation.op === "createVideoCard") {
      affected.push(
        await applyCreateVideoCard(
          operation.title,
          operation.href,
          operation.assetId,
          current,
        ),
      );
    } else if (operation.op === "removeVideoCard") {
      affected.push(await applyRemoveVideoCard(operation.cardId, current));
    } else if (operation.op === "createGallerySection") {
      affected.push(await applyCreateGallerySection(operation.docId, operation.title, current));
    } else if (operation.op === "removeGallerySection") {
      affected.push(await applyRemoveGallerySection(operation.docId, operation.sectionId, current));
    } else if (operation.op === "createGalleryOccurrence") {
      affected.push(await applyCreateGalleryOccurrence(operation, current));
    } else if (operation.op === "setTextOverride") {
      affected.push(
        await applyTextOverride(
          operation.docId,
          operation.path,
          operation.kind,
          operation.value,
          current,
        ),
      );
    } else if (operation.op === "setSharedText") {
      affected.push(
        await applySharedText(operation.docId, operation.path, operation.value, current),
      );
    } else if (operation.op === "resetTextOverride") {
      affected.push(await applyResetOverride(operation.docId, operation.path, current));
    } else if (operation.op === "assignAssetToOccurrence") {
      affected.push(
        await applyAssetAssignment(
          operation.occurrenceId,
          operation.assetId,
          operation.position,
          current,
        ),
      );
    } else if (operation.op === "createPostGalleryOccurrence") {
      affected.push(
        await applyCreatePostGalleryOccurrence(
          operation.slug,
          operation.assetId,
          operation.position,
          current,
        ),
      );
    } else if (operation.op === "removeGalleryOccurrence") {
      affected.push(
        await applyRemoveGalleryOccurrence(operation.occurrenceId, current),
      );
    } else {
      throw new EditorError(400, "Unknown operation");
    }
  }

  return { revision: await computeRevision(), affected };
}
