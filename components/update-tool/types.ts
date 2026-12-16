export type FieldKind =
  | "text"
  | "multiline"
  | "link"
  | "seo"
  | "alt"
  | "uri";

export interface CatalogField {
  id: string;
  docId: string;
  path: string[];
  label: string;
  kind: FieldKind;
  value: string;
  overridden: boolean;
}

export interface CatalogSection {
  id: string;
  label: string;
  fields: CatalogField[];
}

export interface CatalogPage {
  cover?: CatalogImage;
  videoCards?: { id: string; title: string }[];
  gallerySections: { id: string; title: string }[];
  visible?: boolean;
  id: string;
  label: string;
  route: string;
  kind: "site" | "page" | "project" | "post";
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

export interface HistoryEntry {
  id: string;
  revision: string;
  time: string;
  summary: string;
}

export type ChangeOperation =
  | { op: "setGalleryVisibility"; slug: string; visible: boolean }
  | { op: "setImageAsset"; docId: string; path: string[]; assetId: string }
  | { op: "setCoverAsset"; docId: string; assetId: string; position?: string }
  | { op: "createVideoCard"; title: string; href: string; assetId: string }
  | { op: "removeVideoCard"; cardId: string }
  | { op: "createGallerySection"; docId: string; title: string }
  | { op: "removeGallerySection"; docId: string; sectionId: string }
  | { op: "createGalleryOccurrence"; docId: string; sectionId?: string; assetId: string; position?: string }
  | { op: "setTextOverride"; docId: string; path: string[]; kind: FieldKind; value: string }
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
