"use client";

import { useRef } from "react";
import styles from "./update-tool.module.css";

interface CropPositionPickerProps {
  src: string;
  value: string;
  onChange: (value: string) => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function parsePosition(value: string): [number, number] {
  const parts = value.split(/\s+/);
  const x = Number.parseFloat(parts[0] ?? "50") || 50;
  const y = Number.parseFloat(parts[1] ?? "50") || 50;
  return [clamp(x, 0, 100), clamp(y, 0, 100)];
}

export function CropPositionPicker({
  src,
  value,
  onChange,
}: CropPositionPickerProps) {
  const imageRef = useRef<HTMLImageElement>(null);
  const dragging = useRef(false);
  const [x, y] = parsePosition(value);

  function setFromPointer(clientX: number, clientY: number) {
    const image = imageRef.current;
    if (!image) return;
    const rect = image.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nextX = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const nextY = clamp(((clientY - rect.top) / rect.height) * 100, 0, 100);
    onChange(`${Math.round(nextX)}% ${Math.round(nextY)}%`);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setFromPointer(event.clientX, event.clientY);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    setFromPointer(event.clientX, event.clientY);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div className={styles.cropEditor}>
      <div className={styles.cropPicker}>
        <div
          className={styles.cropPickerInner}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <img
            ref={imageRef}
            className={styles.cropPickerImage}
            src={src}
            alt="Focal point selection"
            draggable={false}
          />
          <span
            className={styles.cropHandle}
            style={{ left: `${x}%`, top: `${y}%` }}
            aria-hidden="true"
          />
        </div>
        <p className={styles.cropHint}>
          Drag the dot onto the subject (the face or focal point). Keep it inside the
          dashed safe zone in the previews so the crop won’t cut it off.
        </p>
      </div>

      <div className={styles.cropPreviews}>
        <div className={`${styles.cropFrame} ${styles.cropFrameWide}`}>
          <img src={src} alt="Wide crop preview" style={{ objectPosition: value }} />
          <span className={styles.cropSafeZone} aria-hidden="true" />
          <span className={styles.cropSafeLabel}>safe zone</span>
        </div>
        <div className={`${styles.cropFrame} ${styles.cropFrameTall}`}>
          <img src={src} alt="Tall crop preview" style={{ objectPosition: value }} />
          <span className={styles.cropSafeZone} aria-hidden="true" />
          <span className={styles.cropSafeLabel}>safe zone</span>
        </div>
      </div>
    </div>
  );
}
