import type { AboutContent } from "../../../content/types";
import { ImageParallax } from "../../motion/ImageParallax";
import { Reveal } from "../../motion/Reveal";

interface AboutHeroProps {
  content: AboutContent["hero"];
}

export function AboutHero({ content }: AboutHeroProps) {
  return (
    <section className="about-hero">
      <ImageParallax {...content.image} className="about-hero__media" amount={8} eager />
      <div className="about-hero__scrim" />
      <div className="about-hero__content content-pad">
        <p className="eyebrow mono">[ {content.label} ]</p>
        <Reveal className="about-hero__title">
          <h1 className="display">{content.title}</h1>
        </Reveal>
        <div className="about-hero__meta mono">
          {content.meta.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
