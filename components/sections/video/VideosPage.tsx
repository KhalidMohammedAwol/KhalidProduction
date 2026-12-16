import type { ProjectRecord } from "../../../content/types";
import { getProjectGallerySlots } from "../../../lib/editor/gallery";
import { occurrenceToAsset } from "../../../lib/editor/media-resolver";
import { NextProject } from "../project/NextProject";
import { VideoCardGrid } from "./VideoCardGrid";
import styles from "./VideosPage.module.css";

interface VideosPageProps {
  project: ProjectRecord;
  nextProject?: ProjectRecord;
  nextLabel: string;
}

export function VideosPage({ project, nextProject, nextLabel }: VideosPageProps) {
  const slots = new Map(
    getProjectGallerySlots(project.slug).map((slot) => [
      slot.id,
      occurrenceToAsset(slot.occurrenceId),
    ]),
  );
  const cards = (project.videoCards ?? []).map((video) => ({
    ...video,
    cover: slots.get(video.coverSlot),
  }));

  return (
    <section className={styles.page}>
      <VideoCardGrid cards={cards} />
      {nextProject ? (
        <NextProject label={nextLabel} project={nextProject} />
      ) : null}
    </section>
  );
}
