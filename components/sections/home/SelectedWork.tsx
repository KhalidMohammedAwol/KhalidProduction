import type { ProjectRecord } from "../../../content/types";
import { Reveal } from "../../motion/Reveal";
import { ProjectCard } from "../../cards/ProjectCard";

interface SelectedWorkProps {
  title: string;
  projects: ProjectRecord[];
}

export function SelectedWork({ title, projects }: SelectedWorkProps) {
  return (
    <section className="selected-work content-pad">
      <p className="eyebrow mono">{title}</p>
      <div className="selected-work__grid">
        {projects.map((project, index) => (
          <Reveal
            key={project.slug}
            className={`selected-work__item selected-work__item--${index + 1}`}
            delay={index * 0.06}
          >
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
