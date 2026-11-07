import Link from "next/link";
import type { PostRecord } from "../../content/types";
import { ui } from "../../lib/ui";
import { Media } from "../ui/Media";

interface PostCardProps {
  post: PostRecord;
  featured?: boolean;
}

export function PostCard({ post, featured = false }: PostCardProps) {
  return (
    <Link
      href={`/gallery/${post.slug}`}
      className={`post-card${featured ? " post-card--featured" : ""}`}
    >
      <div className="post-card__content">
        <p className="mono post-card__date">{featured ? post.dateLong : post.dateShort}</p>
        <div className="post-card__meta mono">
          <span>{post.category}</span>
          <span>▪</span>
          <span>{post.readingTime}</span>
        </div>
        <h2 className="display">{post.title}</h2>
        <p className="post-card__excerpt">{post.excerpt}</p>
      </div>
      <div className="post-card__media">
        <Media {...post.cover} />
      </div>
      <span className="post-card__read mono">{ui.postCard.readLabel}</span>
    </Link>
  );
}
