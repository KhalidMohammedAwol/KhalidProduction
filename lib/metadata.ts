import type { Metadata } from "next";
import type { Seo } from "../content/types";

const fallbackImage =
  "/assets/framerusercontent.com/images/ad6ngk3IW0v6KYjR4BVZ0epbPU.png";

export function createMetadata(seo: Seo, path = "/"): Metadata {
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: path },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: path,
      type: "website",
      images: [{ url: seo.image ?? fallbackImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [seo.image ?? fallbackImage],
    },
    robots: { index: true, follow: true, "max-image-preview": "large" },
  };
}
