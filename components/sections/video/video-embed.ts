export function getVideoEmbedUrl(href: string): string | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }

  if (url.protocol !== "https:") return null;
  const hostname = url.hostname.toLowerCase().replace(/^www\./, "");

  if (hostname === "youtube.com" || hostname === "m.youtube.com") {
    const videoId =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1];
    return videoId && /^[\w-]+$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  }

  if (hostname === "youtu.be") {
    const videoId = url.pathname.slice(1).split("/")[0];
    return videoId && /^[\w-]+$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  }

  if (hostname === "vimeo.com" || hostname === "player.vimeo.com") {
    const videoId = url.pathname.match(/^(?:\/video)?\/(\d+)(?:\/|$)/)?.[1];
    if (!videoId) return null;
    const embed = new URL(`https://player.vimeo.com/video/${videoId}`);
    const hash = url.searchParams.get("h");
    if (hash) embed.searchParams.set("h", hash);
    return embed.toString();
  }

  return null;
}
