import type { PostRecord } from "../../../content/types";
import { Media } from "../../ui/Media";
import { Reveal } from "../../motion/Reveal";

interface ArticleBodyProps {
  post: PostRecord;
}

export function ArticleBody({ post }: ArticleBodyProps) {
  return (
    <article className="article-body">
      {post.sections.map((section, index) => (
        <section key={`${section.title ?? "intro"}-${index}`} className="article-body__section content-pad">
          <div className="article-body__copy">
            {section.title && <h2 className="display">{section.title}</h2>}
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {section.images && (
            <div className={`article-body__figures article-body__figures--${section.images.length}`}>
              {section.images.map((image) => (
                <Reveal key={image.src}>
                  <Media {...image} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      ))}
    </article>
  );
}
