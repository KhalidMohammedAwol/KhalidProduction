import type { HomeContent } from "../../../content/types";
import { ImageParallax } from "../../motion/ImageParallax";
import { Reveal } from "../../motion/Reveal";

interface HomeHeroProps {
  content: HomeContent["hero"];
}

export function HomeHero({ content }: HomeHeroProps) {
  return (
    <section className="home-hero">
      <h1 className="home-hero__title display">{content.title}</h1>
      <Reveal className="home-hero__media-wrap">
        <ImageParallax {...content.image} className="home-hero__media" amount={6} eager />
      </Reveal>
    </section>
  );
}
