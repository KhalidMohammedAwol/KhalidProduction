import type { PostRecord } from "../../../content/types";
import { ui } from "../../../lib/ui";
import { PostCard } from "../../cards/PostCard";

interface RelatedPostsProps {
  posts: PostRecord[];
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  return (
    <section className="related-posts content-pad">
      <p className="eyebrow mono">{ui.relatedPosts.label}</p>
      <div>
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
