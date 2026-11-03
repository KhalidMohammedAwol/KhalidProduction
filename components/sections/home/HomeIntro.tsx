import type { HomeContent } from "../../../content/types";
import { ImageParallax } from "../../motion/ImageParallax";
import { Reveal } from "../../motion/Reveal";
import { TextLink } from "../../ui/TextLink";

interface HomeIntroProps {
  content: HomeContent["intro"];
}

export function HomeIntro({ content }: HomeIntroProps) {
  return (
    <section className="home-intro content-pad">
      <p className="eyebrow mono">[ {content.label} ]</p>
      <Reveal className="home-intro__lead display">{content.lead}</Reveal>
      <div className="home-intro__lower">
        <ImageParallax {...content.portrait} className="home-intro__portrait" amount={8} />
        <div className="home-intro__bio">
          <Reveal>
            <p>{content.body}</p>
            <TextLink {...content.cta} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
