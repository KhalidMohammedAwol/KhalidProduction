"use client";

import { useEffect, useRef, useState } from "react";
import type { HeroLoop } from "../../content/video-types";
import { useVideoPolicy } from "./useVideoPolicy";
import styles from "./HeroVideo.module.css";

interface HeroVideoProps {
  loop: HeroLoop;
}

export function HeroVideo({ loop }: HeroVideoProps) {
  const { motionEnabled } = useVideoPolicy();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [activated, setActivated] = useState(false);
  const [failed, setFailed] = useState(false);

  const mountVideo = motionEnabled || activated;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !mountVideo || failed) return;

    if (userPaused) {
      video.pause();
      return;
    }

    const attempt = video.play();
    if (attempt) {
      attempt.catch(() => setAutoplayBlocked(true));
    }
  }, [mountVideo, userPaused, failed]);

  useEffect(() => {
    const handleVisibility = () => {
      const video = videoRef.current;
      if (!video || !mountVideo || failed) return;

      if (document.hidden) {
        video.pause();
        return;
      }

      if (!userPaused && !autoplayBlocked) {
        video.play().catch(() => setAutoplayBlocked(true));
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [mountVideo, userPaused, autoplayBlocked, failed]);

  const handleToggle = () => {
    const video = videoRef.current;

    if (playing) {
      video?.pause();
      setUserPaused(true);
      return;
    }

    setActivated(true);
    setUserPaused(false);
    setAutoplayBlocked(false);
    video?.play().catch(() => setAutoplayBlocked(true));
  };

  const showPlayControl = mountVideo && !failed;

  return (
    <div className={styles.wrap}>
      <img
        className={styles.poster}
        src={loop.poster.src}
        alt={loop.poster.alt}
        style={{ objectPosition: loop.poster.position ?? "center" }}
      />
      {mountVideo && !failed ? (
        <video
          ref={videoRef}
          className={styles.video}
          muted
          loop
          playsInline
          preload={motionEnabled ? "metadata" : "none"}
          aria-hidden="true"
          onPlaying={() => {
            setPlaying(true);
            setAutoplayBlocked(false);
          }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
        >
          <source src={loop.mp4} type="video/mp4" />
          {loop.webm ? <source src={loop.webm} type="video/webm" /> : null}
        </video>
      ) : null}
      {showPlayControl ? (
        <div className={styles.controls}>
          <button type="button" className={styles.toggle} onClick={handleToggle}>
            {playing ? "Pause loop" : "Play loop"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
