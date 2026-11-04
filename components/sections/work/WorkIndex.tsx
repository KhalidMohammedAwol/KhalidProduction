import type { ProjectRecord } from "../../../content/types";
import { ui } from "../../../lib/ui";
import { Reveal } from "../../motion/Reveal";
import { ProjectCard } from "../../cards/ProjectCard";
import { WorkShowcase } from "./WorkShowcase";

interface WorkIndexProps {
  projects: ProjectRecord[];
}

export function WorkIndex({ projects }: WorkIndexProps) {
  return (
    <>
      <h1 className="sr-only">{ui.workIndex.srTitle}</h1>
      <WorkShowcase projects={projects} />
      <section className="work-list content-pad">
        <p className="eyebrow mono">{ui.workIndex.selectedLabel}</p>
        <div>
          {projects.map((project, index) => (
            <Reveal key={project.slug} delay={index * 0.04}>
              <ProjectCard project={project} index={index} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
