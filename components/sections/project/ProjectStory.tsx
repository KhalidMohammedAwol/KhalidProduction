import type { ProjectRecord } from "../../../content/types";
import { ui } from "../../../lib/ui";
import styles from "./Project.module.css";

interface ProjectStoryProps {
  project: ProjectRecord;
}

export function ProjectStory({ project }: ProjectStoryProps) {
  return (
    <section className={`project-story ${styles.story}`}>
      <p className={`mono ${styles.storyLabel}`}>{ui.projectStory.label}</p>
      <div>
        <p>{project.description}</p>
      </div>
    </section>
  );
}
