import type { AboutContent } from "../../../content/types";
import { ImageParallax } from "../../motion/ImageParallax";
import { Reveal } from "../../motion/Reveal";

interface AboutMediaBandProps {
  content: AboutContent["bands"][number];
  kind: "stills" | "light";
}

export function AboutMediaBand({ content, kind }: AboutMediaBandProps) {
  return (
    <section className={`about-media-band about-media-band--${kind}`}>
      <ImageParallax {...content.image} className="about-media-band__image" amount={5} />
      <div className="about-media-band__caption content-pad">
        <span className="mono">{content.caption}</span>
        <Reveal className="about-media-band__lines display">
          {content.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
