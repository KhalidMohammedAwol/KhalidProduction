import Link from "next/link";
import type { HomeContent } from "../../../content/types";
import { ui } from "../../../lib/ui";
import { Arrow } from "../../ui/Arrow";

interface HomeServicesProps {
  content: HomeContent["services"];
}

export function HomeServices({ content }: HomeServicesProps) {
  return (
    <section className="services">
      <div className="services__head">
        <h2 className="display">{content.heading}</h2>
        <p>{content.intro}</p>
      </div>
      <div className="services__labels mono" aria-hidden="true">
        <span>{ui.homeServices.labels.date}</span>
        <span>{ui.homeServices.labels.service}</span>
        <span>{ui.homeServices.labels.details}</span>
        <span>{ui.homeServices.labels.open}</span>
      </div>
      <div className="services__list">
        {content.items.map((item) => (
          <Link key={item.title} href={item.href} className="service-row">
            <div className="service-row__background" aria-hidden="true">
              <img src={item.image.src} alt="" />
              <div className="service-row__scrim" />
            </div>
            <span className="mono">{item.dateLabel}</span>
            <h3 className="display">{item.title}</h3>
            <p>{item.excerpt}</p>
            <span className="service-row__arrow">
              <Arrow direction="right" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
