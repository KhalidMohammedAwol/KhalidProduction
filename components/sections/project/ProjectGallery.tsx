import type { ProjectRecord } from "../../../content/types";
import styles from "./Project.module.css";

interface ProjectGalleryProps {
  project: ProjectRecord;
}

const GALLERY_GROUPS = 4;

export function ProjectGallery({ project }: ProjectGalleryProps) {
  const renderImage = (index: number, className: string) => {
    const image = project.gallery[index];
    if (!image) return null;
    return (
      <div className={`project-gallery__item ${className}`}>
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: image.position ?? "center" }}
        />
      </div>
    );
  };

  const renderGroup = (group: number) => {
    const offset = group * 5;
    return (
      <div className={styles.group} key={`gallery-group-${group}`}>
        {renderImage(offset % 5, styles.full)}
        <div className={`project-gallery__sticky-block ${styles.stickyBlock}`}>
          <div className={`project-gallery__column ${styles.column}`}>
            {renderImage((offset + 1) % 5, styles.half)}
            {renderImage((offset + 2) % 5, styles.half)}
          </div>
          {renderImage((offset + 3) % 5, `project-gallery__sticky ${styles.sticky}`)}
        </div>
        {renderImage((offset + 4) % 5, styles.full)}
      </div>
    );
  };

  return (
    <section className={`project-gallery ${styles.gallery}`}>
      {Array.from({ length: GALLERY_GROUPS }, (_, group) => renderGroup(group))}
    </section>
  );
}
