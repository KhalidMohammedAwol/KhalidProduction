import type { PostRecord } from "../../../content/types";
import { PostCard } from "../../cards/PostCard";

interface RelatedPostsProps {
  posts: PostRecord[];
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  return (
    <section className="related-posts content-pad">
      <p className="eyebrow mono">[ More notes ]</p>
      <div>
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
}
