import type { ProjectRecord } from "../../../content/types";
import { ImageParallax } from "../../motion/ImageParallax";
import { Reveal } from "../../motion/Reveal";

interface ProjectHeroProps {
  project: ProjectRecord;
}

export function ProjectHero({ project }: ProjectHeroProps) {
  return (
    <section className="project-hero">
      <ImageParallax {...project.cover} className="project-hero__media" amount={8} eager />
      <div className="project-hero__scrim" />
      <div className="project-hero__content content-pad">
        <p className="eyebrow mono">{project.category}</p>
        <Reveal>
          <h1 className="display">{project.title}</h1>
        </Reveal>
        <div className="project-hero__meta mono">
          <span>{project.year}</span>
          <span>{project.client}</span>
          <span>{project.role}</span>
        </div>
      </div>
    </section>
  );
}
