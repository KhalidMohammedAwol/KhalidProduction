"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import type { Asset } from "../../content/types";
import { Media } from "../ui/Media";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

interface ImageParallaxProps extends Asset {
  amount?: number;
  className?: string;
  eager?: boolean;
}

export function ImageParallax({
  amount = 12,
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
  const y = useTransform(scrollYProgress, [0, 1], [`-${amount}%`, `${amount}%`]);

  if (reducedMotion) {
    return (
      <div ref={ref} className={className}>
        <div className="parallax-media__image">
          <Media {...asset} className="parallax-media__img" loading={eager ? "eager" : "lazy"} />
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div className="parallax-media__image" style={{ y }}>
        <Media {...asset} className="parallax-media__img" loading={eager ? "eager" : "lazy"} />
      </motion.div>
    </div>
  );
}
