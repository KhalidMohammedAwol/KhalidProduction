import type { ProjectRecord } from "../../../content/types";
import styles from "./Project.module.css";

interface ProjectGalleryProps {
  project: ProjectRecord;
}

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

  return (
    <section className={`project-gallery ${styles.gallery}`}>
      {renderImage(0, styles.full)}
      <div className={`project-gallery__sticky-block ${styles.stickyBlock}`}>
        <div className={`project-gallery__column ${styles.column}`}>
          {renderImage(1, styles.half)}
          {renderImage(2, styles.half)}
        </div>
        {renderImage(3, `project-gallery__sticky ${styles.sticky}`)}
      </div>
      {renderImage(4, styles.full)}
    </section>
  );
}
