"use client";

import { useMemo, useState } from "react";
import type { Asset, ProjectRecord } from "../../../content/types";
import { getProjectGallerySlots } from "../../../lib/editor/gallery";
import { occurrenceToAsset } from "../../../lib/editor/media-resolver";
import { formatUiText, ui } from "../../../lib/ui";
import styles from "./Project.module.css";
import { ProjectGalleryLightbox } from "./ProjectGalleryLightbox";

interface ProjectGalleryProps {
  project: ProjectRecord;
}

type ResolvedItem = {
  key: string;
  asset: Asset;
};

function chunk<T>(items: T[], size: number): T[][] {
  const groups: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    groups.push(items.slice(index, index + size));
  }
  return groups;
}

export function ProjectGallery({ project }: ProjectGalleryProps) {
  const items = useMemo<ResolvedItem[]>(() => {
    const slots = getProjectGallerySlots(project.slug);

    if (slots.length > 0) {
      return slots.flatMap((slot) => {
        const asset = occurrenceToAsset(slot.occurrenceId);
        return asset ? [{ key: slot.id, asset }] : [];
      });
    }

    const source = project.gallery;
    if (source.length === 0) return [];
    return Array.from({ length: source.length * 4 }, (_, index) => ({
      key: `legacy-${index}`,
      asset: source[index % source.length],
    }));
  }, [project.gallery, project.slug]);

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

  const renderCompleteGroup = (group: ResolvedItem[], start: number) => {
    return (
      <>
        {renderImage(group[0], start, styles.full)}
        <div className={`project-gallery__sticky-block ${styles.stickyBlock}`}>
          <div className={`project-gallery__column ${styles.column}`}>
            {renderImage(group[1], start + 1, styles.half)}
            {renderImage(group[2], start + 2, styles.half)}
          </div>
          {renderImage(
            group[3],
            start + 3,
            `project-gallery__sticky ${styles.sticky}`,
          )}
        </div>
        {renderImage(group[4], start + 4, styles.full)}
      </>
    );
  };

  const renderPartialGroup = (group: ResolvedItem[], start: number) => {
    if (group.length === 1) {
      return renderImage(group[0], start, styles.full);
    }
    if (group.length === 2) {
      return (
        <>
          {renderImage(group[0], start, styles.full)}
          {renderImage(group[1], start + 1, styles.full)}
        </>
      );
    }
    if (group.length === 3) {
      return (
        <>
          {renderImage(group[0], start, styles.full)}
          <div className={`project-gallery__sticky-block ${styles.stickyBlock}`}>
            <div className={`project-gallery__column ${styles.column}`}>
              {renderImage(group[1], start + 1, styles.half)}
            </div>
            <div className={`project-gallery__column ${styles.column}`}>
              {renderImage(group[2], start + 2, styles.half)}
            </div>
          </div>
        </>
      );
    }
    if (group.length === 4) {
      return (
        <>
          {renderImage(group[0], start, styles.full)}
          <div className={`project-gallery__sticky-block ${styles.stickyBlock}`}>
            <div className={`project-gallery__column ${styles.column}`}>
              {renderImage(group[1], start + 1, styles.half)}
              {renderImage(group[2], start + 2, styles.half)}
            </div>
            {renderImage(
              group[3],
              start + 3,
              `project-gallery__sticky ${styles.sticky}`,
            )}
          </div>
        </>
      );
    }
    return renderCompleteGroup(group, start);
  };

  const groups = useMemo(() => chunk(items, 5), [items]);

  const renderGroup = (group: ResolvedItem[], groupIndex: number) => {
    const isLast = groupIndex === groups.length - 1;
    const start = groupIndex * 5;
    return (
      <div className={styles.group} key={`gallery-group-${groupIndex}`}>
        {group.length === 5 || !isLast
          ? renderCompleteGroup(group, start)
          : renderPartialGroup(group, start)}
      </div>
    );
  };

  if (items.length === 0) {
    return <section className={`project-gallery ${styles.gallery}`} />;
  }

  return (
    <>
      <section className={`project-gallery ${styles.gallery}`}>
        {groups.map((group, index) => renderGroup(group, index))}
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
