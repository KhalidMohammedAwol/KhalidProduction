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
  videoCards?: { id: string; title: string }[];
  gallerySections: { id: string; title: string }[];
  id: string;
  label: string;
  route: string;
  kind: ContentDocDef["kind"];
  sections: CatalogSection[];
}

export interface CatalogImage {
  imagePath?: string[];
  coverDocId?: string;
  removable?: boolean;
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

function getHomeImages(document: Record<string, unknown>, mediaAssets: MediaAsset[]): CatalogImage[] {
  const images: CatalogImage[] = [];
  const add = (imagePath: string[], value: unknown, label: string) => {
    const src = typeof value === "string" ? value : value && typeof value === "object"
      ? (value as { src?: unknown }).src : undefined;
    if (typeof src !== "string") return;
    const asset = mediaAssets.find((entry) => entry.kind === "image" && entry.src === src);
    const data = value && typeof value === "object" ? value as Asset : undefined;
    images.push({ imagePath, occurrenceId: `home:${imagePath.join(":")}`, slotId: imagePath.join("."), label,
      assetId: asset?.id ?? "", src, alt: data?.alt ?? "", position: data?.position, width: asset?.width,
      height: asset?.height, route: "/", section: "Home", removable: false });
  };
  add(["seo", "image"], (document.seo as Record<string, unknown>)?.image, "SEO image");
  add(["hero", "image"], (document.hero as Record<string, unknown>)?.image, "Hero image");
  add(["intro", "portrait"], (document.intro as Record<string, unknown>)?.portrait, "Intro portrait");
  const items = (document.services as Record<string, unknown>)?.items;
  if (Array.isArray(items)) items.forEach((item, index) =>
    add(["services", "items", String(index), "image"], (item as Record<string, unknown>).image, `Service image ${index + 1}`));
  return images;
}

export async function buildCatalog(): Promise<Catalog> {
  const [overrides, mediaOccurrences, mediaAssets, hiddenGalleries] = await Promise.all([
    readEditableJson<PageOverrides>("content/page-overrides.json"),
    readEditableJson<Record<string, ImageOccurrence>>("content/media-occurrences.json"),
    readEditableJson<MediaAsset[]>("content/media-assets.json"),
    readEditableJson<string[]>("content/gallery-visibility.json"),
  ]);

  const pages: CatalogPage[] = [];
  const videoCoverLabels = new Map<string, string>();
  for (const doc of CONTENT_DOCS) {
    const document = await readEditableJson<{
      cover?: Asset;
      gallerySections?: { id: string; title: string }[];
      videoCards?: { id: string; title: string; coverSlot: string }[];
    }>(
      path.posix.join("content", doc.path),
    );
    if (doc.id === "project.videos") {
      document.videoCards?.forEach((video, index) => {
        const title =
          overrides[`${doc.id}.videoCards.${index}.title`]?.value ?? video.title;
        videoCoverLabels.set(video.coverSlot, title);
      });
    }
    pages.push({
      id: doc.id,
      label: doc.label,
      route: doc.route,
      kind: doc.kind,
      visible: doc.kind === "post" ? !hiddenGalleries.includes(doc.id.slice(5)) : doc.kind === "project" ? !hiddenGalleries.includes(`project:${doc.id.slice(8)}`) : undefined,
      sections: buildFields(doc, document, overrides),
      videoCards: doc.id === "project.videos"
        ? (document.videoCards ?? []).map((video, index) => ({
            id: video.id,
            title: overrides[`${doc.id}.videoCards.${index}.title`]?.value ?? video.title,
          }))
        : undefined,
      cover: document.cover && (doc.kind === "project" || doc.kind === "post") && doc.id !== "project.videos" ? {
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
  const homeDocument = await readEditableJson<Record<string, unknown>>("content/home.json");
  images.push(...getHomeImages(homeDocument, mediaAssets));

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
    const isVideoCover =
      owner?.id === "project.videos" && videoCoverLabels.has(slotId);
    const videoCoverTitle = isVideoCover ? videoCoverLabels.get(slotId) : undefined;
    if (owner?.id === "project.videos" && !isVideoCover) continue;

    images.push({
      occurrenceId,
      sectionId: occurrence.sectionId,
      slotId,
      label: isVideoCover
        ? `Video cover: ${videoCoverTitle || slotId}`
        : labelForSlot(slotId),
      assetId: asset.id,
      src: asset.src ?? "",
      alt: occurrence.alt ?? "",
      position: occurrence.position,
      width: asset.width,
      height: asset.height,
      route: owner?.route ?? "",
      section: isVideoCover ? "Video covers" : "Gallery",
      removable: !isVideoCover,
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
