import type { AboutContent } from "../../../content/types";
import { Reveal } from "../../motion/Reveal";

interface AboutStatementProps {
  content: AboutContent["statement"];
}

export function AboutStatement({ content }: AboutStatementProps) {
  return (
    <section className="about-statement content-pad">
      <p className="eyebrow mono">{content.label}</p>
      <Reveal className="about-statement__text display">{content.text}</Reveal>
      <div className="about-statement__body">
        <p>{content.body}</p>
      </div>
    </section>
  );
}
