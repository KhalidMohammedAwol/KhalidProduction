import Link from "next/link";
import type { ProjectRecord } from "../../content/types";
import { Media } from "../ui/Media";

interface ProjectCardProps {
  project: ProjectRecord;
  index?: number;
  className?: string;
}

export function ProjectCard({ project, index, className }: ProjectCardProps) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className={["project-card", className].filter(Boolean).join(" ")}
    >
      <div className="project-card__media">
        <Media {...project.cover} />
        {typeof index === "number" && (
          <span className="project-card__index display">{String(index + 1).padStart(2, "0")}</span>
        )}
      </div>
      <div className="project-card__caption">
        <div className="project-card__caption-content">
          <h3 className="display">{project.title}</h3>
          <p className="mono">
            <span>{project.year}</span>
            <span aria-hidden="true">▪</span>
            <span>{project.category}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
