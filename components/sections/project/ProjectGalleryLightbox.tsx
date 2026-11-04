"use client";

import { useEffect, useRef } from "react";
import type { Asset } from "../../../content/types";
import styles from "./ProjectGalleryLightbox.module.css";

interface ProjectGalleryLightboxProps {
  images: Asset[];
  index: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function ProjectGalleryLightbox({
  images,
  index,
  onClose,
  onPrevious,
  onNext,
}: ProjectGalleryLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const image = images[index];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onPrevious();
      if (event.key === "ArrowRight") onNext();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, onNext, onPrevious]);

  if (!image) return null;

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Image viewer">
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close image viewer"
        onClick={onClose}
      />
      <button
        ref={closeRef}
        type="button"
        className={`${styles.control} ${styles.close}`}
        aria-label="Close"
        onClick={onClose}
      >
        ×
      </button>
      <button
        type="button"
        className={`${styles.control} ${styles.previous}`}
        aria-label="Previous image"
        onClick={onPrevious}
      >
        ‹
      </button>
      <img className={styles.image} src={image.src} alt={image.alt} />
      <button
        type="button"
        className={`${styles.control} ${styles.next}`}
        aria-label="Next image"
        onClick={onNext}
      >
        ›
      </button>
    </div>
  );
}
