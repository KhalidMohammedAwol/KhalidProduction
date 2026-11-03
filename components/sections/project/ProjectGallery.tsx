import type { ProjectRecord } from "../../../content/types";
import { Media } from "../../ui/Media";

interface ProjectGalleryProps {
  project: ProjectRecord;
}

export function ProjectGallery({ project }: ProjectGalleryProps) {
  return (
    <section className="project-gallery">
      {project.gallery.map((image, index) => (
        <div key={`${image.src}-${index}`} className={`project-gallery__item project-gallery__item--${index + 1}`}>
          <Media {...image} />
        </div>
      ))}
    </section>
  );
}
