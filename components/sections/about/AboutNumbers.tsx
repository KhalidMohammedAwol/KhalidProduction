import type { AboutContent } from "../../../content/types";
import { ui } from "../../../lib/ui";
import { Reveal } from "../../motion/Reveal";
import { Button } from "../../ui/Button";

interface AboutNumbersProps {
  content: AboutContent["numbers"];
}

export function AboutNumbers({ content }: AboutNumbersProps) {
  return (
    <section className="about-numbers">
      <aside className="about-numbers__aside">
        <p className="eyebrow mono">{content.label}</p>
        <h2 className="display">{content.lead}</h2>
        <p>{content.body}</p>
        <Button {...content.cta} />
      </aside>
      <div className="about-numbers__cards">
        {content.cards.map((card, index) => (
          <Reveal key={card.index} delay={index * 0.08}>
            <article className="number-card">
              <header className="mono">
                <span>{card.index}</span>
                <span>{ui.aboutNumbers.settingLabel}</span>
              </header>
              <div className="number-card__art">
                {card.art && <img src={card.art.src} alt={card.art.alt} />}
              </div>
              <h3 className="display">{card.title}</h3>
              <p>{card.description}</p>
              <div className="number-card__value display">{card.value}</div>
              <ul>
                {card.uses.map((use) => (
                  <li key={use} className="mono">
                    <span>▪</span>
                    {use}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
