export interface BunnyPlayerInstance {
  on(event: string, callback: (data?: unknown) => void): void;
  off?(event: string, callback: (data?: unknown) => void): void;
  play(): void;
  pause(): void;
  mute(): void;
  unmute(): void;
}

export interface BunnyPlayerAdapter {
  Player: new (element: HTMLIFrameElement) => BunnyPlayerInstance;
}

interface PlayerJsGlobal {
  Player: new (element: HTMLIFrameElement) => BunnyPlayerInstance;
}

declare global {
  interface Window {
    playerjs?: PlayerJsGlobal;
  }
}

const PLAYER_JS_URL =
  "https://assets.mediadelivery.net/playerjs/playerjs-latest.min.js";

let loadPromise: Promise<BunnyPlayerAdapter | null> | null = null;

export function loadBunnyPlayerApi(): Promise<BunnyPlayerAdapter | null> {
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<BunnyPlayerAdapter | null>((resolve) => {
    if (typeof window === "undefined") {
      resolve(null);
      return;
    }

    const existing = window.playerjs;
    if (existing) {
      resolve({ Player: existing.Player });
      return;
    }

    const script = document.createElement("script");
    script.src = PLAYER_JS_URL;
    script.async = true;

    script.onload = () => {
      const loaded = window.playerjs;
      resolve(loaded ? { Player: loaded.Player } : null);
    };

    script.onerror = () => {
      loadPromise = null;
      resolve(null);
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}
