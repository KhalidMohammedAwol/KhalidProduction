import aboutJson from "../content/about.json";
import contactJson from "../content/contact.json";
import homeJson from "../content/home.json";
import siteJson from "../content/site.json";
import eventsJson from "../content/projects/events.json";
import indoorSeasonJson from "../content/projects/indoor-season.json";
import lifeguardBlueJson from "../content/projects/lifeguard-blue.json";
import portraitsJson from "../content/projects/portraits.json";
import videosJson from "../content/projects/videos.json";
import weddingsJson from "../content/projects/weddings.json";
import colourAtHighNoonJson from "../content/journal/colour-at-high-noon.json";
import oneColourOneGestureJson from "../content/journal/one-colour-one-gesture.json";
import packingLightJson from "../content/journal/packing-light.json";
import tailoringInTallGrassJson from "../content/journal/tailoring-in-tall-grass.json";
import twoWhiteDaysJson from "../content/journal/two-white-days.json";
import warmLampsColdCoatsJson from "../content/journal/warm-lamps-cold-coats.json";
import whatAFaceHoldsJson from "../content/journal/what-a-face-holds.json";
import type {
  AboutContent,
  ContactContent,
  HomeContent,
  PostRecord,
  ProjectRecord,
  SiteContent,
} from "../content/types";

export const site = siteJson as SiteContent;
export const home = homeJson as HomeContent;
export const about = aboutJson as AboutContent;
export const contact = contactJson as ContactContent;

export const projects = [
  videosJson,
  weddingsJson,
  portraitsJson,
  eventsJson,
  indoorSeasonJson,
  lifeguardBlueJson,
] as ProjectRecord[];

export const workProjects = [
  videosJson,
  weddingsJson,
  indoorSeasonJson,
  portraitsJson,
  eventsJson,
  lifeguardBlueJson,
] as ProjectRecord[];

export const posts = [
  oneColourOneGestureJson,
  tailoringInTallGrassJson,
  packingLightJson,
  whatAFaceHoldsJson,
  colourAtHighNoonJson,
  warmLampsColdCoatsJson,
  twoWhiteDaysJson,
] as PostRecord[];

export function getProject(slug: string): ProjectRecord | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getPost(slug: string): PostRecord | undefined {
  return posts.find((post) => post.slug === slug);
}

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
