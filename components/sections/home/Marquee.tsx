"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../../motion/usePrefersReducedMotion";

interface MarqueeProps {
  text: string;
}

export function Marquee({ text }: MarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLSpanElement>(null);
  const itemWidth = useRef(0);
  const [copies, setCopies] = useState(4);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const item = itemRef.current;
    if (!container || !item) return;

    const measure = () => {
      const width = item.getBoundingClientRect().width;
      itemWidth.current = width;
      if (width > 0) {
        setCopies(Math.min(40, Math.max(2, Math.ceil(container.clientWidth / width) + 1)));
      }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(item);
    measure();
    return () => observer.disconnect();
  }, [text]);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;
    track.style.transform = "translate3d(0, 0, 0)";
    if (reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let previousTop = container.getBoundingClientRect().top;
    let phase = 0;
    let frame = 0;
    const update = () => {
      frame = 0;
      const top = container.getBoundingClientRect().top;
      const delta = previousTop - top;
      previousTop = top;
      const width = itemWidth.current;
      if (delta && width > 0) {
        // Source Mn: one horizontal pixel per scroll pixel, wrapping one complete item.
        phase = (((phase - delta) % width) + width) % width - width;
        track.style.transform = `translate3d(${phase.toFixed(2)}px, 0, 0)`;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [reducedMotion]);

  return (
    <section className="marquee" aria-label={text}>
      <div ref={containerRef} className="marquee__viewport">
        <div ref={trackRef} className="marquee__track display" aria-hidden="true">
          {Array.from({ length: copies }, (_, index) => (
            <span ref={index === 0 ? itemRef : undefined} className="marquee__item" key={index}>
              <span>{text}</span>
              <span className="marquee__separator" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
