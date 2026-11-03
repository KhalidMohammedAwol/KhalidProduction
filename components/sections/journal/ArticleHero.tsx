import type { PostRecord } from "../../../content/types";
import { Media } from "../../ui/Media";

interface ArticleHeroProps {
  post: PostRecord;
}

export function ArticleHero({ post }: ArticleHeroProps) {
  return (
    <section className="article-hero content-pad">
      <div className="article-hero__meta mono">
        <p>[ Journal ]</p>
        <p>{post.dateLong}</p>
        <p>▪</p>
        <p>{post.category}</p>
        <p>▪</p>
        <p>{post.readingTime}</p>
      </div>
      <h1 className="display">{post.title}</h1>
      <div className="article-hero__cover">
        <Media {...post.cover} loading="eager" />
      </div>
    </section>
  );
}
