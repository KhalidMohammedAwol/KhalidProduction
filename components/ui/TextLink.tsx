import Link from "next/link";
import type { LinkItem } from "../../content/types";

interface TextLinkProps extends LinkItem {
  className?: string;
}

export function TextLink({ label, href, newTab, className }: TextLinkProps) {
  const classes = ["text-link", className].filter(Boolean).join(" ");
  if (href.startsWith("mailto:") || href.startsWith("http")) {
    return (
      <a
        className={classes}
        href={href}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noreferrer" : undefined}
      >
        <span>{label}</span>
      </a>
    );
  }

  return (
    <Link className={classes} href={href}>
      <span>{label}</span>
    </Link>
  );
}
