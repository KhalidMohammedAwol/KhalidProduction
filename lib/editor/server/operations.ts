import path from "path";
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
    };

const MEDIA_ROOT_KEYS = new Set(["cover", "gallery", "image", "portrait", "art"]);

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
    if (operation.op === "setTextOverride") {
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
    } else {
      throw new EditorError(400, "Unknown operation");
    }
  }

  return { revision: await computeRevision(), affected };
}
