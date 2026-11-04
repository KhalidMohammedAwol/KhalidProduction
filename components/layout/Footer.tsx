import type { SiteContent } from "../../content/types";
import { ui } from "../../lib/ui";
import { TextLink } from "../ui/TextLink";

interface FooterProps {
  content: SiteContent;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className="site-footer mono">
      <span>{content.footer.copyright}</span>
      <nav aria-label={ui.footer.linksAria}>
        {content.footer.links.map((link) => (
          <TextLink key={link.label} {...link} />
        ))}
      </nav>
    </footer>
  );
}
