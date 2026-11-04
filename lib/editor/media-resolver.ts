import mediaAssetsJson from "../../content/media-assets.json";
import mediaLinkGroupsJson from "../../content/media-link-groups.json";
import mediaOccurrencesJson from "../../content/media-occurrences.json";
import type {
  GallerySlot,
  ImageOccurrence,
  MediaAsset,
  MediaLinkGroup,
} from "../../content/editor-types";
import type { Asset } from "../../content/types";

const assets = mediaAssetsJson as MediaAsset[];
const occurrences = mediaOccurrencesJson as Record<string, ImageOccurrence>;
const linkGroups = mediaLinkGroupsJson as MediaLinkGroup[];

export function getAsset(id: string): MediaAsset | undefined {
  return assets.find((asset) => asset.id === id);
}

export function getOccurrence(id: string): ImageOccurrence | undefined {
  return occurrences[id];
}

export function getLinkGroup(id: string): MediaLinkGroup | undefined {
  return linkGroups.find((group) => group.id === id);
}

export function resolveOccurrenceAsset(occurrenceId: string): {
  occurrence?: ImageOccurrence;
  asset?: MediaAsset;
} {
  const occurrence = occurrences[occurrenceId];
  if (!occurrence) return {};

  const authoritativeAssetId =
    occurrence.linkGroupId && getLinkGroup(occurrence.linkGroupId)
      ? getLinkGroup(occurrence.linkGroupId)!.assetId
      : occurrence.assetId;

  return {
    occurrence,
    asset: getAsset(authoritativeAssetId),
  };
}

export function occurrenceToAsset(occurrenceId: string): Asset | undefined {
  const { occurrence, asset } = resolveOccurrenceAsset(occurrenceId);
  if (!asset || asset.kind !== "image" || !asset.src) return undefined;
  return {
    src: asset.src,
    alt: occurrence?.alt ?? "",
    width: asset.width,
    height: asset.height,
    position: occurrence?.position,
  };
}

export function resolveGallerySlot(slot: GallerySlot): {
  slot: GallerySlot;
  asset?: MediaAsset;
  occurrence?: ImageOccurrence;
} {
  const { occurrence, asset } = resolveOccurrenceAsset(slot.occurrenceId);
  return { slot, asset, occurrence };
}

export function resolveGallerySlots(slots: GallerySlot[]): {
  slot: GallerySlot;
  asset?: MediaAsset;
  occurrence?: ImageOccurrence;
}[] {
  return slots.map((slot) => resolveGallerySlot(slot));
}
