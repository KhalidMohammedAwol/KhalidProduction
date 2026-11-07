export type MediaKind = "image" | "bunny-video";

export interface MediaAsset {
  id: string;
  kind: MediaKind;
  src?: string;
  width?: number;
  height?: number;
  originalName?: string;
  bunny?: {
    libraryId: string;
    videoId: string;
    deliveryOrigin: string;
  };
  posterAssetId?: string;
}

export interface ImageOccurrence {
  sectionId?: string;
  id: string;
  assetId: string;
  alt: string;
  position?: string;
  linkGroupId?: string;
}

export interface MediaLinkGroup {
  id: string;
  assetId: string;
  label?: string;
}

export interface GallerySlot {
  sectionId?: string;
  id: string;
  occurrenceId: string;
}

export type TextFieldKind =
  | "text"
  | "multiline"
  | "link"
  | "seo"
  | "alt"
  | "uri";

export interface TextOverride {
  kind: TextFieldKind;
  value: string;
}

export type PageOverrides = Record<string, TextOverride>;
