import type { PostRecord } from "../../../content/types";
import { PostCard } from "../../cards/PostCard";
import { Reveal } from "../../motion/Reveal";

interface JournalGridProps {
  posts: PostRecord[];
}

export function JournalGrid({ posts }: JournalGridProps) {
  return (
    <section className="journal-index">
      <Reveal>
        <PostCard post={posts[0]} featured />
      </Reveal>
      <div className="journal-index__grid">
        {posts.slice(1).map((post, index) => (
          <Reveal key={post.slug} delay={(index % 3) * 0.05}>
            <PostCard post={post} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
