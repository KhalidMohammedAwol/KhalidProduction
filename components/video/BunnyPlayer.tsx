"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Film } from "../../content/video-types";
import { getBunnyEmbedUrl } from "../../lib/bunny-stream";
import type { BunnyEmbedMode } from "../../lib/bunny-stream";
import { loadBunnyPlayerApi } from "./player-api";
import type { BunnyPlayerInstance } from "./player-api";
import styles from "./BunnyPlayer.module.css";

export interface BunnyPlayerProps {
  film: Film;
  libraryId: string;
  mode: BunnyEmbedMode;
  onPlaying?: () => void;
  onError?: (error: Error) => void;
}

export interface BunnyPlayerHandle {
  pause: () => void;
}

const INITIALIZATION_TIMEOUT_MS = 10_000;

export const BunnyPlayer = forwardRef<BunnyPlayerHandle, BunnyPlayerProps>(
  function BunnyPlayer({ film, libraryId, mode, onPlaying, onError }, ref) {
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const instanceRef = useRef<BunnyPlayerInstance | null>(null);
    const onPlayingRef = useRef(onPlaying);
    const onErrorRef = useRef(onError);
    const playerJsId = useId();
    const [attempt, setAttempt] = useState(0);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

    onPlayingRef.current = onPlaying;
    onErrorRef.current = onError;

    const src = useMemo(() => {
      const base = getBunnyEmbedUrl(libraryId, film.videoId, mode);
      const separator = base.includes("?") ? "&" : "?";
      return `${base}${separator}playerjs_id=${encodeURIComponent(playerJsId)}`;
    }, [libraryId, film.videoId, mode, playerJsId]);

    useImperativeHandle(
      ref,
      () => ({
        pause() {
          instanceRef.current?.pause();
        },
      }),
      [],
    );

    useEffect(() => {
      let cancelled = false;
      let timeoutId: number | undefined;

      async function setup() {
        setStatus("loading");
        const adapter = await loadBunnyPlayerApi();
        if (cancelled || !adapter || !iframeRef.current) {
          if (!cancelled) {
            setStatus("error");
            onErrorRef.current?.(
              new Error("Bunny player.js failed to load."),
            );
          }
          return;
        }

        const instance = new adapter.Player(iframeRef.current);
        instanceRef.current = instance;

        const handleReady = () => {
          if (cancelled) return;
          if (timeoutId !== undefined) {
            window.clearTimeout(timeoutId);
            timeoutId = undefined;
          }
          setStatus("ready");
        };
        const handlePlay = () => {
          if (!cancelled) onPlayingRef.current?.();
        };

        instance.on("ready", handleReady);
        instance.on("play", handlePlay);

        timeoutId = window.setTimeout(() => {
          if (!cancelled) {
            setStatus("error");
            onErrorRef.current?.(
              new Error("Bunny player did not become ready in time."),
            );
          }
        }, INITIALIZATION_TIMEOUT_MS);
      }

      void setup();

      return () => {
        cancelled = true;
        if (timeoutId !== undefined) window.clearTimeout(timeoutId);
        instanceRef.current = null;
      };
    }, [libraryId, film.videoId, attempt]);

    return (
      <div
        className={styles.player}
        style={{ aspectRatio: `${film.width} / ${film.height}` }}
      >
        <iframe
          ref={iframeRef}
          className={styles.frame}
          src={src}
          title={film.title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="origin"
        />
        {status === "error" ? (
          <div className={styles.errorBar}>
            <span>This film could not load.</span>
            <button type="button" onClick={() => setAttempt((value) => value + 1)}>
              Retry
            </button>
          </div>
        ) : null}
      </div>
    );
  },
);
