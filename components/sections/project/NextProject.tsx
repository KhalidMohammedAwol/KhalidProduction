import Link from "next/link";
import type { ProjectRecord } from "../../../content/types";
import { Arrow } from "../../ui/Arrow";

interface NextProjectProps {
  label: string;
  project: ProjectRecord;
}

export function NextProject({ label, project }: NextProjectProps) {
  return (
    <Link href={`/work/${project.slug}`} className="next-project">
      <img src={project.cover.src} alt="" />
      <div className="next-project__scrim" />
      <div className="next-project__content content-pad">
        <span className="mono">[ {label} ]</span>
        <h2 className="display">{project.title}</h2>
        <p className="mono">
          {project.year} ▪ {project.category}
        </p>
        <span className="next-project__disc">
          <Arrow direction="right" />
        </span>
      </div>
    </Link>
  );
}
