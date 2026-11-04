"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { SiteContent } from "../../content/types";
import { ui } from "../../lib/ui";
import { Arrow } from "../ui/Arrow";

interface NavbarProps {
  content: SiteContent;
}

export function Navbar({ content }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      if (open) return;
      if (y > 80 && y > lastY.current + 6) setHidden(true);
      if (y < lastY.current - 6 || y <= 80) setHidden(false);
      lastY.current = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    const toggle = toggleRef.current;
    const main = document.querySelector<HTMLElement>(".site-root main");
    const footer = document.querySelector<HTMLElement>(".site-root footer");
    document.body.style.overflow = "hidden";
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");
    const focusFrame = window.requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus === toggle) previousFocus?.focus();
    };
  }, [open]);

  return (
    <>
      <header className={`navbar ${hidden ? "navbar--hidden" : ""}`} data-open={open}>
        <Link className="navbar__brand display" href="/" aria-label={ui.navigation.brandAria}>
          {content.brand}
        </Link>
        <nav className="navbar__links" aria-label={ui.navigation.primaryAria}>
          {content.navigation.map((item) => (
            <Link
              key={item.href}
              className={`navbar__link${
                pathname === item.href || pathname.startsWith(`${item.href}/`) ? " is-active" : ""
              }`}
              href={item.href}
              aria-current={
                pathname === item.href || pathname.startsWith(`${item.href}/`)
                  ? "page"
                  : undefined
              }
            >
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <button
          ref={toggleRef}
          type="button"
          className="navbar__toggle mono"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? ui.navigation.closeLabel : ui.navigation.menuLabel}
        </button>
      </header>

      <div
        ref={menuRef}
        id="mobile-menu"
        className={`mobile-menu${open ? " mobile-menu--open" : ""}`}
        aria-hidden={!open}
      >
        <div className="mobile-menu__top mono">
          <span>{content.menu.kicker}</span>
          <span>{content.menu.place}</span>
        </div>
        <nav className="mobile-menu__nav" aria-label={ui.navigation.mobileAria}>
          {content.navigation.map((item, index) => (
            <Link key={item.href} href={item.href} tabIndex={open ? 0 : -1}>
              <span className="mono">0{index + 1}</span>
              <span className="display">{item.label}</span>
              <Arrow />
            </Link>
          ))}
        </nav>
        <div className="mobile-menu__bottom mono">
          <a href={content.menu.email.href}>{content.menu.email.label}</a>
          <div>
            {content.menu.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                tabIndex={open ? 0 : -1}
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
