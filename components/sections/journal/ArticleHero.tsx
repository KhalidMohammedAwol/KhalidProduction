import type { PostRecord } from "../../../content/types";
import { Media } from "../../ui/Media";

interface ArticleHeroProps {
  post: PostRecord;
}

export function ArticleHero({ post }: ArticleHeroProps) {
  return (
    <section className="article-hero content-pad">
      <h1 className="display">{post.title}</h1>
      <div className="article-hero__cover">
        <Media {...post.cover} loading="eager" />
      </div>
    </section>
  );
}
