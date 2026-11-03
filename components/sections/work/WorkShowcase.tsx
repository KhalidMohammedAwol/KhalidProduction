"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProjectRecord } from "../../../content/types";
import { Media } from "../../ui/Media";

interface WorkShowcaseProps {
  projects: ProjectRecord[];
}

export function WorkShowcase({ projects }: WorkShowcaseProps) {
  const [active, setActive] = useState(0);
  const current = projects[active];

  return (
    <section className="work-showcase">
      <Media {...current.cover} className="work-showcase__background" loading="eager" />
      <div className="work-showcase__scrim" />
      <div className="work-showcase__index content-pad">
        {projects.map((project, index) => (
          <Link
            key={project.slug}
            href={`/work/${project.slug}`}
            className={index === active ? "is-active" : ""}
            onMouseEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
          >
            <span className="display">{project.title}</span>
            <span className="mono">{project.year}</span>
          </Link>
        ))}
      </div>
      <div className="work-showcase__details content-pad">
        <span className="display">{String(active + 1).padStart(2, "0")}</span>
        <div>
          <p className="mono">
            {current.year} ▪ {current.category} ▪ {current.client}
          </p>
          <p>{current.description}</p>
        </div>
      </div>
    </section>
  );
}
