import type { ContactContent } from "../../../content/types";
import { Reveal } from "../../motion/Reveal";
import { TextLink } from "../../ui/TextLink";
import { ContactForm } from "./ContactForm";

interface ContactSectionProps {
  content: ContactContent;
}

export function ContactSection({ content }: ContactSectionProps) {
  return (
    <section className="contact-page">
      <h1 className="contact-page__email display">
        <a href={content.email.href}>{content.email.label}</a>
      </h1>
      <div className="contact-page__details content-pad">
        <Reveal className="contact-page__intro">
          <p className="eyebrow mono">[ {content.workLabel} ]</p>
          <p>{content.intro}</p>
        </Reveal>
        <div className="contact-page__column">
          <p className="mono">[ {content.locationLabel} ]</p>
          <p>{content.location}</p>
        </div>
        <div className="contact-page__column">
          <p className="mono">[ {content.socialsLabel} ]</p>
          <div className="contact-page__links">
            {content.socials.map((social) => (
              <TextLink key={social.label} {...social} />
            ))}
          </div>
        </div>
        <div className="contact-page__column">
          <p className="mono">{content.directLabel}</p>
          <TextLink {...content.email} />
        </div>
      </div>
      <div className="contact-page__form content-pad">
        <ContactForm />
      </div>
    </section>
  );
}
