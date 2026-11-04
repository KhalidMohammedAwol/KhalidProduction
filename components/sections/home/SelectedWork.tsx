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
      <Reveal><h2 className="selected-work__title display">{title}</h2></Reveal>
      <div className="selected-work__grid">
        {projects.map((project, index) => (
          <Reveal
            key={project.slug}
            className={`selected-work__item selected-work__item--${index + 1}`}
            delay={0.1 + index * 0.1}
          >
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
