"use client";

import { useState } from "react";
import type { Asset } from "../../../content/types";
import { getVideoEmbedUrl } from "./video-embed";
import styles from "./VideosPage.module.css";

interface VideoCard {
  id: string;
  title: string;
  href: string;
  cover?: Asset;
}

export function VideoCardGrid({ cards }: { cards: VideoCard[] }) {
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  return (
    <div className={styles.grid}>
      {cards.map((card) => {
        const embedUrl = getVideoEmbedUrl(card.href);
        const isPlaying = activeCardId === card.id && embedUrl !== null;

        return (
          <article className={styles.card} key={card.id}>
            <div className={styles.frame}>
              {isPlaying ? (
                <>
                  <iframe
                    className={styles.player}
                    src={embedUrl}
                    title={card.title}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    loading="lazy"
                  />
                  <button
                    type="button"
                    className={styles.close}
                    onClick={() => setActiveCardId(null)}
                    aria-label={`Close ${card.title}`}
                  >
                    ×
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className={styles.coverButton}
                  disabled={!embedUrl}
                  onClick={() => setActiveCardId(card.id)}
                  aria-label={
                    embedUrl
                      ? `Play ${card.title}`
                      : `Add a YouTube or Vimeo link for ${card.title} in the update tool`
                  }
                >
                  {card.cover ? (
                    <img
                      className={styles.cover}
                      src={card.cover.src}
                      alt={card.cover.alt || card.title}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: card.cover.position ?? "center" }}
                    />
                  ) : (
                    <span className={styles.coverFallback} aria-hidden="true" />
                  )}
                  {embedUrl ? (
                    <span className={styles.play} aria-hidden="true">
                      ▶
                    </span>
                  ) : (
                    <span className={styles.linkNotice}>
                      Add a YouTube or Vimeo link in the update tool
                    </span>
                  )}
                </button>
              )}
            </div>
            <h2 className={styles.title}>{card.title}</h2>
          </article>
        );
      })}
    </div>
  );
}
