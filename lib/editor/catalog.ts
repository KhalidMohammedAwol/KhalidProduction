import path from "path";
import type { Asset } from "../../content/types";
import type {
  GallerySlot,
  ImageOccurrence,
  MediaAsset,
} from "../../content/editor-types";
import type { PageOverrides } from "../../content/editor-types";
import {
  CONTENT_DOCS,
  classifyField,
  sectionLabel,
  type ContentDocDef,
  type EditableFieldKind,
} from "./registry";
import { readEditableJson } from "./server/store";

export interface CatalogField {
  id: string;
  docId: string;
  path: string[];
  label: string;
  kind: EditableFieldKind;
  value: string;
  overridden: boolean;
}

export interface CatalogSection {
  id: string;
  label: string;
  fields: CatalogField[];
}

export interface CatalogPage {
  visible?: boolean;
  cover?: CatalogImage;
  gallerySections: { id: string; title: string }[];
  id: string;
  label: string;
  route: string;
  kind: ContentDocDef["kind"];
  sections: CatalogSection[];
}

export interface CatalogImage {
  coverDocId?: string;
  sectionId?: string;
  occurrenceId: string;
  slotId: string;
  label: string;
  assetId: string;
  src: string;
  alt: string;
  position?: string;
  width?: number;
  height?: number;
  route: string;
  section: string;
}

export interface CatalogMediaAsset {
  id: string;
  src: string;
  width?: number;
  height?: number;
}

export interface Catalog {
  enabled: boolean;
  revision: string;
  pages: CatalogPage[];
  images: CatalogImage[];
  mediaLibrary: CatalogMediaAsset[];
}

const MEDIA_ROOT_KEYS = new Set(["cover", "gallery", "image", "portrait", "art"]);

function isInsideMedia(pathSegments: string[]): boolean {
  return pathSegments.some((segment) => MEDIA_ROOT_KEYS.has(segment));
}

function walkDocument(
  doc: ContentDocDef,
  value: unknown,
  pathSegments: string[],
  overrides: PageOverrides,
  output: CatalogField[],
): void {
  if (typeof value === "string") {
    if (isInsideMedia(pathSegments)) return;
    const classified = classifyField(pathSegments, value);
    if (!classified || !classified.editable) return;
    const id = [doc.id, ...pathSegments].join(".");
    const override = overrides[id];
    output.push({
      id,
      docId: doc.id,
      path: pathSegments,
      label: pathSegments[pathSegments.length - 1] ?? id,
      kind: classified.kind,
      value: override && typeof override.value === "string" ? override.value : value,
      overridden: Boolean(override),
    });
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      walkDocument(doc, item, [...pathSegments, String(index)], overrides, output);
    });
    return;
  }

  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      walkDocument(doc, child, [...pathSegments, key], overrides, output);
    }
  }
}

function buildFields(
  doc: ContentDocDef,
  document: unknown,
  overrides: PageOverrides,
): CatalogSection[] {
  const fields: CatalogField[] = [];
  walkDocument(doc, document, [], overrides, fields);

  const sections = new Map<string, CatalogSection>();
  for (const field of fields) {
    const label = sectionLabel(doc, field.path);
    const id = `${doc.id}.${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    const existing = sections.get(id);
    if (existing) {
      existing.fields.push(field);
    } else {
      sections.set(id, { id, label, fields: [field] });
    }
  }
  return Array.from(sections.values());
}

function labelForSlot(slotId: string): string {
  const match = slotId.match(/-g(\d+)$/);
  return match ? `Photo ${Number(match[1])}` : slotId;
}

export async function buildCatalog(): Promise<Catalog> {
  const [overrides, mediaOccurrences, mediaAssets, hiddenGalleries] = await Promise.all([
    readEditableJson<PageOverrides>("content/page-overrides.json"),
    readEditableJson<Record<string, ImageOccurrence>>("content/media-occurrences.json"),
    readEditableJson<MediaAsset[]>("content/media-assets.json"),
    readEditableJson<string[]>("content/gallery-visibility.json"),
  ]);

  const pages: CatalogPage[] = [];
  for (const doc of CONTENT_DOCS) {
    const document = await readEditableJson<{ cover?: Asset; gallerySections?: { id: string; title: string }[] }>(
      path.posix.join("content", doc.path),
    );
    pages.push({
      id: doc.id,
      label: doc.label,
      route: doc.route,
      kind: doc.kind,
      visible: doc.kind === "post" ? !hiddenGalleries.includes(doc.id.slice(5)) : doc.kind === "project" ? !hiddenGalleries.includes(`project:${doc.id.slice(8)}`) : undefined,
      sections: buildFields(doc, document, overrides),
      cover: document.cover && (doc.kind === "project" || doc.kind === "post") ? {
        ...document.cover,
        coverDocId: doc.id,
        occurrenceId: `${doc.id.replace(".", ":")}:cover`,
        slotId: "cover",
        label: "Cover photo",
        assetId: mediaAssets.find((asset) => asset.kind === "image" && asset.src === document.cover!.src)?.id ?? "",
        route: doc.route,
        section: "Cover",
      } : undefined,
      gallerySections: (document.gallerySections ?? []).map((section, index) => ({
        ...section,
        title: overrides[`${doc.id}.gallerySections.${index}.title`]?.value ?? section.title,
      })),
    });
  }

  const assetsById = new Map(mediaAssets.map((asset) => [asset.id, asset]));
  const images: CatalogImage[] = [];

  for (const [occurrenceId, occurrence] of Object.entries(mediaOccurrences)) {
    const asset = assetsById.get(occurrence.assetId);
    if (!asset || asset.kind !== "image") continue;

    const parts = occurrenceId.split(":");
    const slug = parts[1] ?? "";
    const slotId = occurrenceId.split(":").pop() ?? occurrenceId;
    const owner = CONTENT_DOCS.find(
      (doc) =>
        (doc.kind === "project" && doc.id === `project.${slug}`) ||
        (doc.kind === "post" && doc.id === `post.${slug}`),
    );

    images.push({
      occurrenceId,
      sectionId: occurrence.sectionId,
      slotId,
      label: labelForSlot(slotId),
      assetId: asset.id,
      src: asset.src ?? "",
      alt: occurrence.alt ?? "",
      position: occurrence.position,
      width: asset.width,
      height: asset.height,
      route: owner?.route ?? "",
      section: "Gallery",
    });
  }

  images.sort((a, b) => a.occurrenceId.localeCompare(b.occurrenceId));

  const mediaLibrary = mediaAssets
    .filter((asset) => asset.kind === "image" && asset.src)
    .map((asset) => ({
      id: asset.id,
      src: asset.src ?? "",
      width: asset.width,
      height: asset.height,
    }));

  return {
    enabled: true,
    revision: "",
    pages,
    images,
    mediaLibrary,
  };
}

export type { GallerySlot };
