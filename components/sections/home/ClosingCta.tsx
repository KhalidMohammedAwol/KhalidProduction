import type { HomeContent } from "../../../content/types";
import { Reveal } from "../../motion/Reveal";
import { Button } from "../../ui/Button";

interface ClosingCtaProps {
  content: HomeContent["closing"];
}

export function ClosingCta({ content }: ClosingCtaProps) {
  return (
    <section className="closing-cta">
      <Reveal>
        <h2 className="display">{content.title}</h2>
      </Reveal>
      <div className="closing-cta__foot">
        <Button {...content.cta} />
        <span className="mono">{content.place}</span>
      </div>
    </section>
  );
}
