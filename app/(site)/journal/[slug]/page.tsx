import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArticleBody } from "../../../../components/sections/journal/ArticleBody";
import { ArticleHero } from "../../../../components/sections/journal/ArticleHero";
import { RelatedPosts } from "../../../../components/sections/journal/RelatedPosts";
import { getPost, getRelatedPosts, posts } from "../../../../lib/content";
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
  return createMetadata(post.seo, `/journal/${post.slug}`);
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <>
      <ArticleHero post={post} />
      <ArticleBody post={post} />
      <RelatedPosts posts={getRelatedPosts(post)} />
    </>
  );
}
