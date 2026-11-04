"use client";

import { useEffect, useRef } from "react";
import type { Film } from "../../content/video-types";
import { BunnyPlayer } from "./BunnyPlayer";
import styles from "./VideoLightbox.module.css";

interface VideoLightboxProps {
  films: Film[];
  index: number;
  libraryId: string;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function VideoLightbox({
  films,
  index,
  libraryId,
  onClose,
  onPrevious,
  onNext,
}: VideoLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const film = films[index];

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

  if (!film) return null;

  const playerWidth = `min(calc(100vw - 96px), calc((100vh - 176px) * ${film.width} / ${film.height}))`;

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={`Video viewer, ${film.title}`}
    >
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close video viewer"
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
        aria-label="Previous video"
        onClick={onPrevious}
      >
        ‹
      </button>
      <div className={styles.stage}>
        <div
          className={styles.playerWrap}
          style={{ width: playerWidth }}
        >
          <BunnyPlayer
            key={film.videoId}
            film={film}
            libraryId={libraryId}
            mode="featured"
          />
        </div>
        <div className={styles.meta}>
          <h2 className={styles.title}>{film.title}</h2>
          {film.description ? (
            <p className={styles.description}>{film.description}</p>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        className={`${styles.control} ${styles.next}`}
        aria-label="Next video"
        onClick={onNext}
      >
        ›
      </button>
    </div>
  );
}
