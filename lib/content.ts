import aboutJson from "../content/about.json";
import contactJson from "../content/contact.json";
import homeJson from "../content/home.json";
import siteJson from "../content/site.json";
import galleryVisibilityJson from "../content/gallery-visibility.json";
import eventsJson from "../content/projects/events.json";
import indoorSeasonJson from "../content/projects/indoor-season.json";
import lifeguardBlueJson from "../content/projects/lifeguard-blue.json";
import portraitsJson from "../content/projects/portraits.json";
import videosJson from "../content/projects/videos.json";
import weddingsJson from "../content/projects/weddings.json";
import colourAtHighNoonJson from "../content/gallery/colour-at-high-noon.json";
import oneColourOneGestureJson from "../content/gallery/one-colour-one-gesture.json";
import packingLightJson from "../content/gallery/packing-light.json";
import tailoringInTallGrassJson from "../content/gallery/tailoring-in-tall-grass.json";
import twoWhiteDaysJson from "../content/gallery/two-white-days.json";
import warmLampsColdCoatsJson from "../content/gallery/warm-lamps-cold-coats.json";
import whatAFaceHoldsJson from "../content/gallery/what-a-face-holds.json";
import type {
  AboutContent,
  ContactContent,
  HomeContent,
  PostRecord,
  ProjectRecord,
  SiteContent,
} from "../content/types";
import { applyDocumentOverrides } from "./editor/text-resolver";

export const site = applyDocumentOverrides(siteJson as SiteContent, "site");
export const home = applyDocumentOverrides(homeJson as HomeContent, "home");
export const about = applyDocumentOverrides(aboutJson as AboutContent, "about");
export const contact = applyDocumentOverrides(contactJson as ContactContent, "contact");

export const projects = [
  applyDocumentOverrides(videosJson, "project.videos"),
  applyDocumentOverrides(weddingsJson, "project.weddings"),
  applyDocumentOverrides(portraitsJson, "project.portraits"),
  applyDocumentOverrides(eventsJson, "project.events"),
  applyDocumentOverrides(indoorSeasonJson, "project.indoor-season"),
  applyDocumentOverrides(lifeguardBlueJson, "project.lifeguard-blue"),
] as ProjectRecord[];

export const workProjects = [
  applyDocumentOverrides(videosJson, "project.videos"),
  applyDocumentOverrides(weddingsJson, "project.weddings"),
  applyDocumentOverrides(indoorSeasonJson, "project.indoor-season"),
  applyDocumentOverrides(portraitsJson, "project.portraits"),
  applyDocumentOverrides(eventsJson, "project.events"),
  applyDocumentOverrides(lifeguardBlueJson, "project.lifeguard-blue"),
] as ProjectRecord[];

export const posts = [
  applyDocumentOverrides(oneColourOneGestureJson, "post.one-colour-one-gesture"),
  applyDocumentOverrides(tailoringInTallGrassJson, "post.tailoring-in-tall-grass"),
  applyDocumentOverrides(packingLightJson, "post.packing-light"),
  applyDocumentOverrides(whatAFaceHoldsJson, "post.what-a-face-holds"),
  applyDocumentOverrides(colourAtHighNoonJson, "post.colour-at-high-noon"),
  applyDocumentOverrides(warmLampsColdCoatsJson, "post.warm-lamps-cold-coats"),
  applyDocumentOverrides(twoWhiteDaysJson, "post.two-white-days"),
] as PostRecord[];

export const visibleProjects = projects.filter(
  (project) => !(galleryVisibilityJson as string[]).includes(`project:${project.slug}`),
);

export const visibleWorkProjects = workProjects.filter(
  (project) => !(galleryVisibilityJson as string[]).includes(`project:${project.slug}`),
);

export function getProject(slug: string): ProjectRecord | undefined {
  if ((galleryVisibilityJson as string[]).includes(`project:${slug}`)) return undefined;
  return projects.find((project) => project.slug === slug);
}

export function getPost(slug: string): PostRecord | undefined {
  const post = posts.find((entry) => entry.slug === slug);
  if (!post) return undefined;
  // Visibility is a build-time content setting; do not expose hidden gallery routes.
  return (galleryVisibilityJson as string[]).includes(slug) ? undefined : post;
}

export const visiblePosts = posts.filter((post) => !(galleryVisibilityJson as string[]).includes(post.slug));

export function getSelectedProjects(): ProjectRecord[] {
  return home.selected.slugs
    .map((slug) => getProject(slug))
    .filter((project): project is ProjectRecord => Boolean(project));
}

export function getRelatedPosts(post: PostRecord): PostRecord[] {
  return post.relatedSlugs
    .map((slug) => getPost(slug))
    .filter((related): related is PostRecord => Boolean(related));
}

export function getNextProject(project: ProjectRecord): ProjectRecord | undefined {
  return getProject(project.next.slug);
}
