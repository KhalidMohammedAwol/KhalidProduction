"use client";

import { motion } from "framer-motion";
import type { ProjectRecord } from "../../../content/types";
import { ImageParallax } from "../../motion/ImageParallax";
import styles from "./Project.module.css";

interface ProjectHeroProps {
  project: ProjectRecord;
}

export function ProjectHero({ project }: ProjectHeroProps) {
  return (
    <section className={`project-hero ${styles.hero}`}>
      <ImageParallax
        {...project.cover}
        className="project-hero__media"
        parallaxY={25}
        parallaxX={1}
        eager
      />
      <div className={`project-hero__scrim ${styles.scrim}`} />
      <div className={`project-hero__content ${styles.heroContent}`}>
        <motion.p
          className={`mono ${styles.category}`}
          initial={{ opacity: 0.001, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6, ease: [0.12, 0.23, 0.27, 1] }}
        >
          {project.category}
        </motion.p>
        <div className={styles.title}>
          <motion.h1
            className="display"
            initial={{ opacity: 0.001, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.12, 0.23, 0.27, 1] }}
          >
            {project.title}
          </motion.h1>
        </div>
        <div className={`project-hero__meta mono ${styles.meta}`}>
          <motion.span
            initial={{ opacity: 0.001, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.12, 0.23, 0.27, 1] }}
          >
            /{project.year}
          </motion.span>
          <motion.span
            className={styles.metaClient}
            initial={{ opacity: 0.001, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6, ease: [0.12, 0.23, 0.27, 1] }}
          >
            {project.client}
          </motion.span>
          <motion.span
            initial={{ opacity: 0.001, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6, ease: [0.12, 0.23, 0.27, 1] }}
          >
            {project.role}
          </motion.span>
        </div>
      </div>
    </section>
  );
}
