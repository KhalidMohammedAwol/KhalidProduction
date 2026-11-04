import type { HomeContent } from "../../../content/types";
import { ImageParallax } from "../../motion/ImageParallax";
import { Reveal } from "../../motion/Reveal";
import { Button } from "../../ui/Button";

interface HomeIntroProps {
  content: HomeContent["intro"];
}

export function HomeIntro({ content }: HomeIntroProps) {
  return (
    <section className="home-intro content-pad">
      <div className="home-intro__statement">
        <div className="home-intro__statement-content">
          <Reveal><p className="eyebrow">[ {content.label} ]</p></Reveal>
          <Reveal><p className="home-intro__lead">{content.lead}</p></Reveal>
        </div>
      </div>
      <ImageParallax
        {...content.portrait}
        className="home-intro__portrait"
        horizontal
        parallaxX={30}
        parallaxXSmall={10}
      />
      <div className="home-intro__bio">
        <div className="home-intro__bio-content">
          <Reveal><p>{content.body}</p></Reveal>
          <Reveal><Button {...content.cta} /></Reveal>
        </div>
      </div>
    </section>
  );
}
