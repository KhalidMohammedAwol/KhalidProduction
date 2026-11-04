"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import type { Asset } from "../../content/types";
import { Media } from "../ui/Media";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

interface ImageParallaxProps extends Asset {
  horizontal?: boolean;
  parallaxY?: number;
  parallaxX?: number;
  parallaxXSmall?: number;
  /** Backwards-compatible vertical amount. Ignored when parallaxY is set. */
  amount?: number;
  className?: string;
  eager?: boolean;
}

export function ImageParallax({
  amount = 12,
  horizontal = false,
  parallaxY,
  parallaxX = 10,
  parallaxXSmall,
  className,
  eager,
  ...asset
}: ImageParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const verticalAmount = parallaxY ?? amount;
  const progress = useTransform(scrollYProgress, [0, 1], [1, -1]);
  const y = useTransform(progress, (value) => {
    const height = ref.current?.getBoundingClientRect().height ?? 0;
    return value * (Math.abs(verticalAmount) / 100) * height * 0.5;
  });
  const x = useTransform(progress, (value) => {
    const width = ref.current?.getBoundingClientRect().width ?? 0;
    const viewportWidth = typeof window === "undefined" ? 1200 : window.innerWidth;
    const amount = viewportWidth < 810 && parallaxXSmall ? parallaxXSmall : parallaxX;
    const percentage = Math.min(100, Math.max(1, amount)) * 0.12;
    return value * width * (percentage / 100);
  });

  const verticalOverscan = Math.abs(verticalAmount) * 0.5;
  const horizontalAmount = parallaxXSmall
    ? parallaxX
    : Math.min(100, Math.max(1, parallaxX));
  const horizontalPercentage = Math.min(100, Math.max(1, horizontalAmount)) * 0.12;

  const innerStyle = horizontal
    ? {
        top: 0,
        bottom: 0,
        left: `-${horizontalPercentage}%`,
        right: `-${horizontalPercentage}%`,
      }
    : {
        top: `-${verticalOverscan}px`,
        bottom: `-${verticalOverscan}px`,
        left: 0,
        right: 0,
      };

  if (reducedMotion) {
    return (
      <div ref={ref} className={className}>
        <div className="parallax-media__image" style={innerStyle}>
          <Media {...asset} className="parallax-media__img" loading={eager ? "eager" : "lazy"} />
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        className="parallax-media__image"
        style={{ ...innerStyle, x: horizontal ? x : 0, y: horizontal ? 0 : y }}
      >
        <Media {...asset} className="parallax-media__img" loading={eager ? "eager" : "lazy"} />
      </motion.div>
    </div>
  );
}
