import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { NextProject } from "../../../../components/sections/project/NextProject";
import { ProjectGallery } from "../../../../components/sections/project/ProjectGallery";
import { ProjectHero } from "../../../../components/sections/project/ProjectHero";
import { ProjectStory } from "../../../../components/sections/project/ProjectStory";
import { VideosPage } from "../../../../components/sections/video/VideosPage";
import { getNextProject, getProject, visibleProjects } from "../../../../lib/content";
import { createMetadata } from "../../../../lib/metadata";
import {
  isEnabledCollection,
  videoCollection,
} from "../../../../lib/video-content";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return visibleProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return createMetadata(project.seo, `/work/${project.slug}`);
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const nextProject = getNextProject(project);

  if (slug === "videos" && isEnabledCollection(videoCollection)) {
    return (
      <VideosPage
        collection={videoCollection}
        nextProject={nextProject}
        nextLabel={project.next.label}
      />
    );
  }

  return (
    <>
      <ProjectHero project={project} />
      <ProjectStory project={project} />
      <ProjectGallery project={project} />
      {nextProject && <NextProject label={project.next.label} project={nextProject} />}
    </>
  );
}
