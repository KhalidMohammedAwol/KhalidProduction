export type ContentDocKind = "site" | "page" | "project" | "post";

export interface ContentDocDef {
  id: string;
  label: string;
  route: string;
  path: string;
  kind: ContentDocKind;
}

export const CONTENT_DOCS: ContentDocDef[] = [
  { id: "site", label: "Shared site content", route: "shared", path: "site.json", kind: "site" },
  { id: "home", label: "Home", route: "/", path: "home.json", kind: "page" },
  { id: "about", label: "About", route: "/about", path: "about.json", kind: "page" },
  { id: "contact", label: "Contact", route: "/contact", path: "contact.json", kind: "page" },
  { id: "project.videos", label: "Videos", route: "/work/videos", path: "projects/videos.json", kind: "project" },
  { id: "project.weddings", label: "Weddings", route: "/work/weddings", path: "projects/weddings.json", kind: "project" },
  { id: "project.portraits", label: "Portraits", route: "/work/portraits", path: "projects/portraits.json", kind: "project" },
  { id: "project.events", label: "Events", route: "/work/events", path: "projects/events.json", kind: "project" },
  { id: "project.indoor-season", label: "Indoor Season", route: "/work/indoor-season", path: "projects/indoor-season.json", kind: "project" },
  { id: "project.lifeguard-blue", label: "Lifeguard Blue", route: "/work/lifeguard-blue", path: "projects/lifeguard-blue.json", kind: "project" },
  { id: "post.one-colour-one-gesture", label: "One colour, one gesture", route: "/gallery/one-colour-one-gesture", path: "gallery/one-colour-one-gesture.json", kind: "post" },
  { id: "post.tailoring-in-tall-grass", label: "Tailoring in tall grass", route: "/gallery/tailoring-in-tall-grass", path: "gallery/tailoring-in-tall-grass.json", kind: "post" },
  { id: "post.packing-light", label: "Packing light", route: "/gallery/packing-light", path: "gallery/packing-light.json", kind: "post" },
  { id: "post.what-a-face-holds", label: "What a face holds", route: "/gallery/what-a-face-holds", path: "gallery/what-a-face-holds.json", kind: "post" },
  { id: "post.colour-at-high-noon", label: "Colour at high noon", route: "/gallery/colour-at-high-noon", path: "gallery/colour-at-high-noon.json", kind: "post" },
  { id: "post.warm-lamps-cold-coats", label: "Warm lamps, cold coats", route: "/gallery/warm-lamps-cold-coats", path: "gallery/warm-lamps-cold-coats.json", kind: "post" },
  { id: "post.two-white-days", label: "Two white days", route: "/gallery/two-white-days", path: "gallery/two-white-days.json", kind: "post" },
];

export function getContentDoc(id: string): ContentDocDef | undefined {
  return CONTENT_DOCS.find((doc) => doc.id === id);
}

const SECTION_LABELS: Record<string, string> = {
  seo: "SEO & accessibility",
  hero: "Hero",
  intro: "Intro",
  selected: "Selected work",
  allProjects: "All projects",
  marquee: "Marquee",
  services: "Services",
  closing: "Closing",
  statement: "Statement",
  bands: "Media band",
  numbers: "Numbers",
  commissions: "Commissions",
  quote: "Quote",
  cover: "Cover",
  gallery: "Gallery",
  gallerySections: "Photoshoot sections",
  next: "Next project",
  videoCards: "Video cards",
  sections: "Article",
  relatedSlugs: "Related",
  navigation: "Navigation",
  footer: "Footer",
  menu: "Menu",
};

export function sectionLabel(doc: ContentDocDef, path: string[]): string {
  const root = path[0];
  if (root && SECTION_LABELS[root]) return SECTION_LABELS[root];
  if (doc.kind === "project") return "Project details";
  if (doc.kind === "post") return "Article details";
  if (doc.kind === "site") return "Shared";
  return "Page content";
}

const SKIP_KEYS = new Set([
  "id",
  "slug",
  "slugs",
  "relatedSlugs",
  "src",
  "image",
  "portrait",
  "art",
  "cover",
  "coverSlot",
]);

const SKIP_ANYWHERE_KEYS = new Set(["slugs", "relatedSlugs"]);

export type EditableFieldKind = "text" | "multiline" | "link" | "seo" | "alt" | "uri";

export function classifyField(
  path: string[],
  value: string,
): { kind: EditableFieldKind; editable: boolean } | null {
  const key = path[path.length - 1] ?? "";

  if (SKIP_KEYS.has(key)) return null;
  if (path.some((segment) => SKIP_ANYWHERE_KEYS.has(segment))) return null;

  const isSeo = path[0] === "seo";
  if (isSeo) {
    if (key === "image") return null;
    return { kind: "seo", editable: true };
  }

  if (key === "href") return { kind: "uri", editable: true };
  if (key === "alt") return { kind: "alt", editable: true };
  if (key === "label" && path.includes("email")) return { kind: "text", editable: true };
  if (
    value.startsWith("/") ||
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("mailto:")
  ) {
    return { kind: "uri", editable: true };
  }

  if (value.length > 160 || value.includes("\n")) {
    return { kind: "multiline", editable: true };
  }

  return { kind: "text", editable: true };
}

export function isImageField(path: string[]): boolean {
  const key = path[path.length - 1] ?? "";
  return key === "src" || key === "image";
}
