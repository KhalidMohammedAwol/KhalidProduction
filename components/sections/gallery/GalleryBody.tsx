import type { Asset, PostRecord } from "../../../content/types";
import { ProjectGallery } from "../project/ProjectGallery";

function postFallbackAssets(post: PostRecord): Asset[] {
  const assets: Asset[] = [];
  if (post.cover?.src) assets.push(post.cover);
  for (const section of post.sections) {
    for (const image of section.images ?? []) {
      if (image?.src) assets.push(image);
    }
  }
  return assets;
}


export function GalleryBody({ post }: { post: PostRecord }) {
  return (
    <ProjectGallery
      kind="post"
      project={{ slug: post.slug, gallery: postFallbackAssets(post), gallerySections: post.gallerySections, galleryManaged: post.galleryManaged }}
    />
  );
}
