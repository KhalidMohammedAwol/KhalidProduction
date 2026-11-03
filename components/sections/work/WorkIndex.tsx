import type { ProjectRecord } from "../../../content/types";
import { Reveal } from "../../motion/Reveal";
import { ProjectCard } from "../../cards/ProjectCard";
import { WorkShowcase } from "./WorkShowcase";

interface WorkIndexProps {
  projects: ProjectRecord[];
}

export function WorkIndex({ projects }: WorkIndexProps) {
  return (
    <>
      <h1 className="sr-only">Work</h1>
      <WorkShowcase projects={projects} />
      <section className="work-list content-pad">
        <p className="eyebrow mono">[ Selected projects ]</p>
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
