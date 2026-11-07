import mediaOccurrencesJson from "../../content/media-occurrences.json";
import type { GallerySlot, ImageOccurrence } from "../../content/editor-types";

const occurrences = mediaOccurrencesJson as Record<string, ImageOccurrence>;

export function getProjectGallerySlots(slug: string): GallerySlot[] {
  const prefix = `project:${slug}:gallery:`;
  const slots: GallerySlot[] = [];

  for (const occurrenceId of Object.keys(occurrences)) {
    if (!occurrenceId.startsWith(prefix)) continue;
    const slotId = occurrenceId.slice(prefix.length);
    if (!slotId) continue;
    slots.push({ id: slotId, occurrenceId, sectionId: occurrences[occurrenceId].sectionId });
  }

  slots.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  return slots;
}

export function getPostGallerySlots(slug: string): GallerySlot[] {
  const prefix = `post:${slug}:gallery:`;
  const slots: GallerySlot[] = [];

  for (const occurrenceId of Object.keys(occurrences)) {
    if (!occurrenceId.startsWith(prefix)) continue;
    const slotId = occurrenceId.slice(prefix.length);
    if (!slotId) continue;
    slots.push({ id: slotId, occurrenceId, sectionId: occurrences[occurrenceId].sectionId });
  }

  slots.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  return slots;
}
