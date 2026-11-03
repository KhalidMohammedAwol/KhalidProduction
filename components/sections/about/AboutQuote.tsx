import type { AboutContent } from "../../../content/types";
import { Reveal } from "../../motion/Reveal";

interface AboutQuoteProps {
  content: AboutContent["quote"];
}

export function AboutQuote({ content }: AboutQuoteProps) {
  return (
    <section className="about-quote content-pad">
      <Reveal>
        <p className="display">{content}</p>
      </Reveal>
    </section>
  );
}
