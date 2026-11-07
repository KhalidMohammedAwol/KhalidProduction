import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GalleryBody } from "../../../../components/sections/gallery/GalleryBody";
import { ArticleHero } from "../../../../components/sections/journal/ArticleHero";
import { getPost, posts } from "../../../../lib/content";
import { createMetadata } from "../../../../lib/metadata";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return createMetadata(post.seo, `/gallery/${post.slug}`);
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <>
      <ArticleHero post={post} />
      <GalleryBody post={post} />
    </>
  );
}
