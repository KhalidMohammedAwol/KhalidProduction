import Link from "next/link";
import type { ProjectRecord } from "../../../content/types";
import { Arrow } from "../../ui/Arrow";
import { CanvasShuffle } from "../../motion/CanvasShuffle";

interface AllProjectsBandProps {
  label: string;
  href: string;
  note: string;
  projects: ProjectRecord[];
}

export function AllProjectsBand({ label, href, note, projects }: AllProjectsBandProps) {
  return (
    <Link href={href} className="all-projects">
      <div className="all-projects__collage" aria-hidden="true">
        <CanvasShuffle images={projects.map((project) => project.cover)} />
      </div>
      <div className="all-projects__bar">
        <h2 className="display">{label}</h2>
        <span className="mono">{note}</span>
        <span className="all-projects__disc">
          <Arrow direction="right" />
        </span>
      </div>
    </Link>
  );
}
