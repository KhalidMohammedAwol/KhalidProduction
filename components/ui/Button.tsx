import Link from "next/link";
import type { LinkItem } from "../../content/types";
import { Arrow } from "./Arrow";

interface ButtonProps extends LinkItem {
  inverse?: boolean;
  className?: string;
}

export function Button({ label, href, newTab, inverse, className }: ButtonProps) {
  const external = href.startsWith("mailto:") || href.startsWith("http");
  const classes = ["outline-button", inverse ? "outline-button--inverse" : "", className]
    .filter(Boolean)
    .join(" ");
  const content = (
    <>
      <span>{label}</span>
      <span className="outline-button__arrow">
        <Arrow />
      </span>
    </>
  );

  if (external) {
    return (
      <a
        className={classes}
        href={href}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noreferrer" : undefined}
      >
        {content}
      </a>
    );
  }

  return (
    <Link className={classes} href={href}>
      {content}
    </Link>
  );
}
