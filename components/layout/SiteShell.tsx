import type { ReactNode } from "react";
import { site } from "../../lib/content";
import { PageTransition } from "../motion/PageTransition";
import { RetireExportWorker } from "../motion/RetireExportWorker";
import { SmoothScroll } from "../motion/SmoothScroll";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";

interface SiteShellProps {
  children: ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  return (
    <>
      <RetireExportWorker />
      <SmoothScroll />
      <PageTransition />
      <div className="site-root">
        <Navbar content={site} />
        <main>{children}</main>
        <Footer content={site} />
      </div>
    </>
  );
}
