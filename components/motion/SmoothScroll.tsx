"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { registerPageScroll } from "../../lib/page-scroll";

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 4,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
    });
    const unregister = registerPageScroll(lenis);
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      unregister();
      lenis.destroy();
    };
  }, []);

  return null;
}
