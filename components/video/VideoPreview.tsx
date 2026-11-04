"use client";

import { useEffect, useRef, useState } from "react";
import type { Film } from "../../content/video-types";
import styles from "./VideoPreview.module.css";

interface VideoPreviewProps {
  film: Film;
  motionEnabled: boolean;
  active: boolean;
  onActivate: () => void;
}

function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function VideoPreview({
  film,
  motionEnabled,
  active,
  onActivate,
}: VideoPreviewProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  const hasPreview = Boolean(film.preview?.mp4 || film.preview?.webm);
  const canShowMotion = motionEnabled && hasPreview && !failed;

  useEffect(() => {
    setFailed(false);
  }, [film.id]);

  useEffect(() => {
    const node = cardRef.current;
    if (!node || !hasPreview) return;

    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);
        }
        setVisible(entry.isIntersecting);
      },
      { rootMargin: "400px 0px", threshold: 0 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [film.id, hasPreview]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (active && visible && motionEnabled && !failed) {
      const attempt = video.play();
      if (attempt) {
        attempt.catch(() => {
          // Autoplay can be rejected by the browser; the still poster remains.
        });
      }
    } else {
      video.pause();
    }
  }, [active, visible, motionEnabled, failed]);

  return (
    <button
      ref={cardRef}
      type="button"
      className={styles.card}
      onClick={onActivate}
      aria-label={`Play ${film.title}`}
    >
      <span
        className={styles.frame}
        style={{ aspectRatio: `${film.width} / ${film.height}` }}
      >
        <img
          className={styles.media}
          src={film.poster.src}
          alt={film.poster.alt}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: film.poster.position ?? "center" }}
        />
        {canShowMotion && nearViewport ? (
          <video
            ref={videoRef}
            className={styles.media}
            muted
            loop
            playsInline
            preload="metadata"
            tabIndex={-1}
            aria-hidden="true"
            onError={() => setFailed(true)}
          >
            {film.preview?.mp4 ? (
              <source src={film.preview.mp4} type="video/mp4" />
            ) : null}
            {film.preview?.webm ? (
              <source src={film.preview.webm} type="video/webm" />
            ) : null}
          </video>
        ) : null}
        <span className={styles.scrim} aria-hidden="true" />
        <span className={styles.playDisc} aria-hidden="true">
          <span className={styles.playGlyph}>▶</span>
        </span>
      </span>
      <span className={styles.meta}>
        <span className={styles.title}>{film.title}</span>
        {film.description ? (
          <span className={styles.description}>{film.description}</span>
        ) : null}
        <span className={styles.duration}>{formatDuration(film.durationSeconds)}</span>
      </span>
    </button>
  );
}
