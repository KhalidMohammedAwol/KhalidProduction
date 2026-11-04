"use client";

import { useMemo, useState } from "react";
import type { Asset, ProjectRecord } from "../../../content/types";
import styles from "./Project.module.css";
import { ProjectGalleryLightbox } from "./ProjectGalleryLightbox";

interface ProjectGalleryProps {
  project: ProjectRecord;
}

const GALLERY_GROUPS = 4;

export function ProjectGallery({ project }: ProjectGalleryProps) {
  const images = useMemo(() => {
    const source = project.gallery;
    if (source.length === 0) return [];
    return Array.from({ length: source.length * GALLERY_GROUPS }, (_, index) => {
      return source[index % source.length];
    });
  }, [project.gallery]);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const renderImage = (image: Asset, index: number, className: string) => {
    return (
      <div className={`project-gallery__item ${className}`}>
        <button
          type="button"
          className={styles.imageButton}
          onClick={() => setSelectedIndex(index)}
          aria-label={`Open image ${index + 1} of ${images.length}`}
        >
          <img
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: image.position ?? "center" }}
          />
        </button>
      </div>
    );
  };

  const renderGroup = (group: number) => {
    const offset = group * 5;
    return (
      <div className={styles.group} key={`gallery-group-${group}`}>
        {renderImage(images[offset], offset, styles.full)}
        <div className={`project-gallery__sticky-block ${styles.stickyBlock}`}>
          <div className={`project-gallery__column ${styles.column}`}>
            {renderImage(images[offset + 1], offset + 1, styles.half)}
            {renderImage(images[offset + 2], offset + 2, styles.half)}
          </div>
          {renderImage(
            images[offset + 3],
            offset + 3,
            `project-gallery__sticky ${styles.sticky}`,
          )}
        </div>
        {renderImage(images[offset + 4], offset + 4, styles.full)}
      </div>
    );
  };

  return (
    <>
      <section className={`project-gallery ${styles.gallery}`}>
        {Array.from({ length: GALLERY_GROUPS }, (_, group) => renderGroup(group))}
      </section>
      {selectedIndex !== null && (
        <ProjectGalleryLightbox
          images={images}
          index={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          onPrevious={() =>
            setSelectedIndex((current) =>
              current === null ? current : (current - 1 + images.length) % images.length,
            )
          }
          onNext={() =>
            setSelectedIndex((current) =>
              current === null ? current : (current + 1) % images.length,
            )
          }
        />
      )}
    </>
  );
}
