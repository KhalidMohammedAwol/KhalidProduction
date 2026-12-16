import type { HeroLoop } from "./video-types";

export interface Asset {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  position?: string;
}

export interface LinkItem {
  label: string;
  href: string;
  newTab?: boolean;
}

export interface Seo {
  title: string;
  description: string;
  image?: string;
}

export interface SiteContent {
  brand: string;
  navigation: LinkItem[];
  footer: {
    copyright: string;
    links: LinkItem[];
  };
  menu: {
    kicker: string;
    place: string;
    email: LinkItem;
    socials: LinkItem[];
  };
}

export interface ServiceRecord {
  dateLabel: string;
  title: string;
  excerpt: string;
  href: string;
  image: Asset;
}

export interface HomeContent {
  seo: Seo;
  hero: {
    title: string;
    image: Asset;
    video?: HeroLoop;
  };
  intro: {
    label: string;
    lead: string;
    body: string;
    portrait: Asset;
    cta: LinkItem;
  };
  selected: {
    title: string;
    slugs: string[];
  };
  allProjects: {
    label: string;
    href: string;
    note: string;
  };
  marquee: string;
  services: {
    heading: string;
    intro: string;
    items: ServiceRecord[];
  };
  closing: {
    title: string;
    place: string;
    cta: LinkItem;
  };
}

export interface Commission {
  number: string;
  title: string;
  meta: string;
  description: string;
  deliverables: string[];
}

export interface AboutContent {
  seo: Seo;
  hero: {
    label: string;
    title: string;
    image: Asset;
    meta: string[];
  };
  statement: {
    label: string;
    text: string;
    body: string;
  };
  bands: {
    image: Asset;
    caption: string;
    lines: string[];
  }[];
  numbers: {
    label: string;
    lead: string;
    body: string;
    cta: LinkItem;
    cards: {
      index: string;
      title: string;
      description: string;
      value: string;
      uses: string[];
      art?: Asset;
    }[];
  };
  commissions: {
    label: string;
    intro: string;
    items: Commission[];
  };
  quote: string;
}

export interface ContactContent {
  seo: Seo;
  email: LinkItem;
  workLabel: string;
  intro: string;
  locationLabel: string;
  location: string;
  socialsLabel: string;
  socials: LinkItem[];
  directLabel: string;
}

export interface GallerySection {
  id: string;
  title: string;
}

export interface ProjectRecord {
  gallerySections?: GallerySection[];
  galleryManaged?: boolean;
  videoCards?: {
    id: string;
    title: string;
    href: string;
    coverSlot: string;
  }[];
  slug: string;
  title: string;
  year: string;
  category: string;
  client: string;
  role: string;
  description: string;
  cover: Asset;
  gallery: Asset[];
  next: {
    label: string;
    slug: string;
  };
  seo: Seo;
}

export interface ArticleSection {
  title?: string;
  paragraphs: string[];
  images?: Asset[];
}

export interface PostRecord {
  gallerySections?: GallerySection[];
  galleryManaged?: boolean;
  slug: string;
  title: string;
  dateISO: string;
  dateLong: string;
  dateShort: string;
  category: string;
  readingTime: string;
  excerpt: string;
  cover: Asset;
  sections: ArticleSection[];
  relatedSlugs: string[];
  seo: Seo;
}
