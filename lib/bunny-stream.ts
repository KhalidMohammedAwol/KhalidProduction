export type BunnyEmbedMode = "featured" | "activated";

const PLAYER_ORIGIN = "https://player.mediadelivery.net";

function encodeId(value: string): string {
  return encodeURIComponent(value.trim());
}

export function getBunnyEmbedUrl(
  libraryId: string,
  videoId: string,
  mode: BunnyEmbedMode,
): string {
  const params = new URLSearchParams();
  params.set("autoplay", "true");
  params.set("muted", "true");
  params.set("loop", "false");
  params.set("playsinline", "true");

  if (mode === "featured") {
    params.set("preload", "true");
  }

  return `${PLAYER_ORIGIN}/embed/${encodeId(libraryId)}/${encodeId(videoId)}?${params.toString()}`;
}

export function isBunnyEmbedUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.origin === PLAYER_ORIGIN;
  } catch {
    return false;
  }
}
