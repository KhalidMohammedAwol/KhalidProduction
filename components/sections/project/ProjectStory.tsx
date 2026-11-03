import type { ProjectRecord } from "../../../content/types";

interface ProjectStoryProps {
  project: ProjectRecord;
}

export function ProjectStory({ project }: ProjectStoryProps) {
  return (
    <section className="project-story content-pad">
      <p className="eyebrow mono">[ The story ]</p>
      <div>
        <h2 className="display">{project.client}</h2>
        <p>{project.description}</p>
      </div>
    </section>
  );
}
