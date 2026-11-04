"use client";

import { useEffect, useRef } from "react";
import type { Asset } from "../../content/types";
import styles from "./CanvasShuffle.module.css";

interface CanvasShuffleProps {
  images: Asset[];
  className?: string;
}

type Drawable = ImageBitmap | HTMLImageElement;

const CADENCE = 90;
const DPR_CAP = 1.5;
const LOAD_CONCURRENCY = 3;
const RESIZE_DEBOUNCE = 200;

function coverRect(
  sourceWidth: number,
  sourceHeight: number,
  width: number,
  height: number,
): [number, number, number, number] {
  if (!sourceWidth || !sourceHeight || !width || !height) return [0, 0, width, height];
  const sourceRatio = sourceWidth / sourceHeight;
  const targetRatio = width / height;
  let cropWidth = sourceWidth;
  let cropHeight = sourceHeight;

  if (sourceRatio > targetRatio) {
    cropWidth = sourceHeight * targetRatio;
  } else {
    cropHeight = sourceWidth / targetRatio;
  }

  const x = (sourceWidth - cropWidth) / 2;
  const y = (sourceHeight - cropHeight) / 2;
  return [x, y, cropWidth, cropHeight];
}

function shuffle<T>(items: readonly T[], previous?: T): T[] {
  const list = [...items];
  for (let index = list.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [list[index], list[swapIndex]] = [list[swapIndex], list[index]];
  }
  if (list.length > 1 && previous !== undefined && list[0] === previous) {
    [list[0], list[1]] = [list[1], list[0]];
  }
  return list;
}

async function loadImage(src: string): Promise<Drawable> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(await (await fetch(src)).blob());
    } catch {
      // Fall through to the image element path below.
    }
  }

  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load ${src}`));
    image.src = src;
  });
}

export function CanvasShuffle({ images, className }: CanvasShuffleProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.dataset.active = "false";

    const host = canvas.closest<HTMLElement>(".all-projects");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let active = false;
    let disposed = false;
    let cycle: number[] = [];
    let position = 0;
    let timer = 0;
    let resizeTimer = 0;
    let generation = 0;
    const loaded: (Drawable | null)[] = images.map(() => null);

    const closeBitmaps = () => {
      for (const item of loaded) {
        if (item && "close" in item) item.close();
      }
    };

    const draw = (index: number) => {
      if (!width || !height) return;
      const item = loaded[index];
      if (!item) return;
      const naturalWidth = "naturalWidth" in item ? item.naturalWidth : item.width;
      const naturalHeight = "naturalHeight" in item ? item.naturalHeight : item.height;
      const [sx, sy, sourceWidth, sourceHeight] = coverRect(
        naturalWidth,
        naturalHeight,
        width,
        height,
      );
      context.clearRect(0, 0, width, height);
      context.drawImage(item, sx, sy, sourceWidth, sourceHeight, 0, 0, width, height);
    };

    const drawStable = () => {
      if (cycle.length === 0) cycle = shuffle(images.map((_, index) => index));
      draw(cycle[0]);
    };

    const tick = () => {
      if (!active || loaded.every((item) => !item)) {
        timer = window.setTimeout(tick, CADENCE);
        return;
      }
      if (position >= cycle.length) {
        const previous = cycle[position - 1];
        cycle = shuffle(images.map((_, index) => index), previous);
        position = 0;
      }
      draw(cycle[position]);
      position += 1;
      timer = window.setTimeout(tick, CADENCE);
    };

    const start = () => {
      canvas.dataset.active = "true";
      if (reducedMotion) {
        drawStable();
        return;
      }
      if (!active) {
        active = true;
        window.clearTimeout(timer);
        tick();
      }
    };

    const stop = () => {
      active = false;
      canvas.dataset.active = "false";
      window.clearTimeout(timer);
      if (reducedMotion) drawStable();
    };

    const preload = async () => {
      const run = generation;
      let cursor = 0;
      const worker = async () => {
        if (disposed || run !== generation) return;
        while (cursor < images.length) {
          const index = cursor;
          cursor += 1;
          try {
            loaded[index] = await loadImage(images[index].src);
          } catch {
            loaded[index] = null;
          }
          if (disposed || run !== generation) return;
          if (!active) drawStable();
        }
      };
      await Promise.all(
        Array.from({ length: Math.min(LOAD_CONCURRENCY, images.length) }, worker),
      );
    };

    const measure = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      const nextWidth = Math.max(1, Math.round(rect.width * dpr));
      const nextHeight = Math.max(1, Math.round(rect.height * dpr));
      if (nextWidth === width && nextHeight === height) return;
      width = nextWidth;
      height = nextHeight;
      canvas.width = width;
      canvas.height = height;
      const readyIndex = loaded.findIndex((item) => Boolean(item));
      draw(readyIndex >= 0 ? readyIndex : 0);
    };

    const scheduleMeasure = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, RESIZE_DEBOUNCE);
    };

    const onPointerEnter = () => {
      if (finePointer) start();
    };
    const onPointerLeave = () => {
      if (finePointer) stop();
    };
    const onFocusIn = () => start();
    const onFocusOut = (event: FocusEvent) => {
      const nextTarget = event.relatedTarget as Node | null;
      if (!nextTarget || !host?.contains(nextTarget)) stop();
    };

    if (host) {
      host.addEventListener("pointerenter", onPointerEnter);
      host.addEventListener("pointerleave", onPointerLeave);
      host.addEventListener("focusin", onFocusIn);
      host.addEventListener("focusout", onFocusOut);
    }
    window.addEventListener("resize", scheduleMeasure);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          preload();
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(canvas);

    measure();
    if (reducedMotion) preload().then(drawStable);

    return () => {
      disposed = true;
      generation += 1;
      active = false;
      window.clearTimeout(timer);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("resize", scheduleMeasure);
      if (host) {
        host.removeEventListener("pointerenter", onPointerEnter);
        host.removeEventListener("pointerleave", onPointerLeave);
        host.removeEventListener("focusin", onFocusIn);
        host.removeEventListener("focusout", onFocusOut);
      }
      observer.disconnect();
      closeBitmaps();
    };
  }, [images]);

  return (
    <canvas
      ref={canvasRef}
      className={[styles.canvas, className].filter(Boolean).join(" ")}
      aria-hidden="true"
    />
  );
}
