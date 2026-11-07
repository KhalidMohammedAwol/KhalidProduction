"use client";

import { useMemo, useState } from "react";
import type { Asset, ProjectRecord } from "../../../content/types";
import { getPostGallerySlots, getProjectGallerySlots } from "../../../lib/editor/gallery";
import { occurrenceToAsset } from "../../../lib/editor/media-resolver";
import { formatUiText, ui } from "../../../lib/ui";
import styles from "./Project.module.css";
import { ProjectGalleryLightbox } from "./ProjectGalleryLightbox";

interface ProjectGalleryProps {
  project: Pick<ProjectRecord, "slug" | "gallery" | "gallerySections" | "galleryManaged">;
  kind?: "project" | "post";
}

type ResolvedItem = {
  key: string;
  sectionId?: string;
  asset: Asset;
};

function chunk<T>(items: T[], size: number): T[][] {
  const groups: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    groups.push(items.slice(index, index + size));
  }
  return groups;
}

export function ProjectGallery({ project, kind = "project" }: ProjectGalleryProps) {
  const items = useMemo<ResolvedItem[]>(() => {
    const slots = kind === "post" ? getPostGallerySlots(project.slug) : getProjectGallerySlots(project.slug);

    if (slots.length > 0) {
      return slots.flatMap((slot) => {
        const asset = occurrenceToAsset(slot.occurrenceId);
        return asset ? [{ key: slot.id, sectionId: slot.sectionId, asset }] : [];
      }).sort((a, b) => {
        const sections = project.gallerySections ?? [];
        return sections.findIndex((section) => section.id === a.sectionId)
          - sections.findIndex((section) => section.id === b.sectionId);
      });
    }

    if (project.galleryManaged) return [];
    const source = project.gallery;
    if (source.length === 0) return [];
    return Array.from({ length: source.length * (kind === "project" ? 4 : 1) }, (_, index) => ({
      key: `legacy-${index}`,
      asset: source[index % source.length],
    }));
  }, [project.gallery, project.slug, project.gallerySections, project.galleryManaged, kind]);

  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const selectedIndex = useMemo(() => {
    if (selectedKey === null) return null;
    const index = items.findIndex((item) => item.key === selectedKey);
    return index >= 0 ? index : null;
  }, [items, selectedKey]);

  const renderImage = (item: ResolvedItem, index: number, className: string) => {
    return (
      <div key={item.key} className={`project-gallery__item ${className}`}>
        <button
          type="button"
          className={styles.imageButton}
          onClick={() => setSelectedKey(item.key)}
          aria-label={formatUiText(ui.gallery.openAria, {
            number: index + 1,
            count: items.length,
          })}
        >
          <img
            src={item.asset.src}
            alt={item.asset.alt}
            width={item.asset.width}
            height={item.asset.height}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: item.asset.position ?? "center" }}
          />
        </button>
      </div>
    );
  };

  const renderGroup = (group: ResolvedItem[], start: number) => (
    <>
      {renderImage(group[0], start, styles.full)}
      {group.length > 1 && (
        <div className={`project-gallery__sticky-block ${styles.stickyBlock}`}>
          <div className={`project-gallery__column ${styles.column}`}>
            {renderImage(group[1], start + 1, styles.half)}
            {group[2] && renderImage(group[2], start + 2, styles.half)}
          </div>
          {group[3] && renderImage(
            group[3],
            start + 3,
            `project-gallery__sticky ${styles.sticky}`,
          )}
        </div>
      )}
      {group[4] && renderImage(group[4], start + 4, styles.full)}
    </>
  );

  const groups = useMemo(() => {
    const sections = [{ id: undefined }, ...(project.gallerySections ?? [])];
    let start = 0;
    return sections.flatMap((section) => {
      const sectionItems = items.filter((item) => item.sectionId === section.id);
      return chunk(sectionItems, 5).map((group) => {
        const result = { group, start, sectionId: section.id };
        start += group.length;
        return result;
      });
    });
  }, [items, project.gallerySections]);

  if (items.length === 0) {
    return <section className={`project-gallery ${styles.gallery}`} />;
  }

  return (
    <>
      <section className={`project-gallery ${styles.gallery}`}>
        {groups.map(({ group, start, sectionId }) => (
          <div key={group[0].key} className={styles.group} data-photoshoot-section={sectionId}>
            {renderGroup(group, start)}
          </div>
        ))}
      </section>
      {selectedIndex !== null && items[selectedIndex] && (
        <ProjectGalleryLightbox
          images={items.map((item) => item.asset)}
          index={selectedIndex}
          onClose={() => setSelectedKey(null)}
          onPrevious={() =>
            setSelectedKey(
              items[(selectedIndex - 1 + items.length) % items.length].key,
            )
          }
          onNext={() =>
            setSelectedKey(items[(selectedIndex + 1) % items.length].key)
          }
        />
      )}
    </>
  );
}
