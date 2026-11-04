import Link from "next/link";
import type { ProjectRecord } from "../../../content/types";
import { Arrow } from "../../ui/Arrow";
import styles from "./NextProject.module.css";

interface NextProjectProps {
  label: string;
  project: ProjectRecord;
}

export function NextProject({ label, project }: NextProjectProps) {
  return (
    <Link href={`/work/${project.slug}`} className={styles.band}>
      <img src={project.cover.src} alt="" className={styles.image} />
      <div className={styles.scrim} />
      <div className={styles.content}>
        <span className={`mono ${styles.label}`}>[ {label} ]</span>
        <h2 className={`display ${styles.title}`}>{project.title}</h2>
        <div className={styles.metaRow}>
          <span className={`mono ${styles.meta}`}>
            <span>{project.year}</span>
            <span>▪</span>
            <span>{project.category}</span>
          </span>
          <span className={styles.disc} aria-hidden="true">
            <Arrow />
          </span>
        </div>
      </div>
    </Link>
  );
}
