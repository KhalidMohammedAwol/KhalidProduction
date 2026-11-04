"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ProjectRecord } from "../../../content/types";
import type { VideoCollection } from "../../../content/video-types";
import {
  getFeaturedFilm,
  getRemainingFilms,
} from "../../../lib/video-content";
import { BunnyPlayer } from "../../video/BunnyPlayer";
import { VideoPreview } from "../../video/VideoPreview";
import { VideoLightbox } from "../../video/VideoLightbox";
import { useVideoPolicy } from "../../video/useVideoPolicy";
import { NextProject } from "../project/NextProject";
import styles from "./VideosPage.module.css";

interface VideosPageProps {
  collection: VideoCollection;
  nextProject?: ProjectRecord;
  nextLabel: string;
}

export function VideosPage({
  collection,
  nextProject,
  nextLabel,
}: VideosPageProps) {
  const { motionEnabled } = useVideoPolicy();
  const featured = getFeaturedFilm(collection);
  const films = collection.films;
  const remaining = useMemo(
    () => getRemainingFilms(collection),
    [collection],
  );
  const cardRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());

  const [activeFilmId, setActiveFilmId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [previewsPaused, setPreviewsPaused] = useState(false);
  const [visibleOrder, setVisibleOrder] = useState<string[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setVisibleOrder(remaining.map((film) => film.id));
      return;
    }

    const nodes = remaining
      .map((film) => cardRefs.current.get(film.id))
      .filter((node): node is HTMLDivElement => Boolean(node));
    if (nodes.length === 0) return;

    const order: string[] = [];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          const id = target.dataset.filmId;
          if (!id) continue;
          const index = order.indexOf(id);
          if (entry.isIntersecting && index === -1) order.push(id);
          if (!entry.isIntersecting && index !== -1) order.splice(index, 1);
        }
        setVisibleOrder([...order]);
      },
      { rootMargin: "200px 0px", threshold: 0 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [remaining]);

  useEffect(() => {
    if (!motionEnabled || !featured) return;
    setActiveFilmId((current) => current ?? featured.id);
  }, [motionEnabled, featured]);

  if (!featured) return null;

  const previewSlotIds = previewsPaused
    ? []
    : visibleOrder.filter((id) => id !== activeFilmId).slice(0, 2);

  const activate = (id: string) => setActiveFilmId(id);
  const openLightbox = (id: string) => {
    const filmIndex = films.findIndex((film) => film.id === id);
    if (filmIndex !== -1) setLightboxIndex(filmIndex);
  };

  return (
    <section className={styles.page}>
      <div className={styles.featured}>
        {activeFilmId === featured.id ? (
          <BunnyPlayer
            film={featured}
            libraryId={collection.libraryId}
            mode="featured"
          />
        ) : (
          <button
            type="button"
            className={styles.featuredButton}
            onClick={() => activate(featured.id)}
            aria-label={`Play ${featured.title}`}
          >
            <span
              className={styles.featuredFrame}
              style={{ aspectRatio: `${featured.width} / ${featured.height}` }}
            >
              <img
                className={styles.featuredMedia}
                src={featured.poster.src}
                alt={featured.poster.alt}
                loading="eager"
                decoding="async"
              />
              <span className={styles.playDisc} aria-hidden="true">
                ▶
              </span>
            </span>
            <span className={styles.featuredMeta}>
              <span className={styles.featuredTitle}>{featured.title}</span>
              {featured.description ? (
                <span className={styles.featuredDescription}>
                  {featured.description}
                </span>
              ) : null}
            </span>
          </button>
        )}
      </div>

      <div className={styles.toolbar}>
        <h2 className={styles.heading}>Films</h2>
        <button
          type="button"
          className={styles.previewToggle}
          onClick={() => setPreviewsPaused((value) => !value)}
        >
          {previewsPaused ? "Play previews" : "Pause previews"}
        </button>
      </div>

      <div className={styles.grid}>
        {remaining.map((film) => (
          <div
            key={film.id}
            data-film-id={film.id}
            ref={(node) => {
              cardRefs.current.set(film.id, node);
            }}
          >
            <VideoPreview
              film={film}
              motionEnabled={motionEnabled}
              active={previewSlotIds.includes(film.id)}
              onActivate={() => openLightbox(film.id)}
            />
          </div>
        ))}
      </div>

      {nextProject ? (
        <NextProject label={nextLabel} project={nextProject} />
      ) : null}

      {lightboxIndex !== null ? (
        <VideoLightbox
          films={films}
          index={lightboxIndex}
          libraryId={collection.libraryId}
          onClose={() => setLightboxIndex(null)}
          onPrevious={() =>
            setLightboxIndex((current) =>
              current === null
                ? current
                : (current - 1 + films.length) % films.length,
            )
          }
          onNext={() =>
            setLightboxIndex((current) =>
              current === null ? current : (current + 1) % films.length,
            )
          }
        />
      ) : null}
    </section>
  );
}
