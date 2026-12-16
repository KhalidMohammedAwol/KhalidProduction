import type { Asset } from "./types";

export const MAX_VIDEO_CARDS = 20;

export interface Film {
  id: string;
  videoId: string;
  title: string;
  description?: string;
  durationSeconds: number;
  width: number;
  height: number;
  poster: Asset;
  preview?: {
    mp4?: string;
    webm?: string;
    animatedWebp?: string;
  };
}

export interface VideoCollection {
  enabled: boolean;
  libraryId: string;
  deliveryOrigin: string;
  featuredId: string;
  films: Film[];
}

export interface HeroLoop {
  enabled: boolean;
  mp4: string;
  webm?: string;
  poster: Asset;
  width: number;
  height: number;
}
