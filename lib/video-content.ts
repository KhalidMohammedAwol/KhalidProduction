import videoJson from "../content/videos.json";
import type { Film, VideoCollection } from "../content/video-types";
import type { Asset } from "../content/types";

const DISABLED_COLLECTION: VideoCollection = {
  enabled: false,
  libraryId: "",
  deliveryOrigin: "",
  featuredId: "",
  films: [],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function isAsset(value: unknown): value is Asset {
  if (!isRecord(value)) return false;
  return isNonEmptyString(value.src) && typeof value.alt === "string";
}

function isAllowedMediaUrl(value: string, deliveryOrigin: URL): boolean {
  if (value.startsWith("/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.origin === deliveryOrigin.origin;
  } catch {
    return false;
  }
}

function parseDeliveryOrigin(value: unknown): URL | null {
  if (!isNonEmptyString(value)) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    return url;
  } catch {
    return null;
  }
}

function isValidPreview(
  preview: unknown,
  deliveryOrigin: URL,
): preview is Film["preview"] {
  if (preview === undefined) return true;
  if (!isRecord(preview)) return false;

  const fields: (keyof NonNullable<Film["preview"]>)[] = [
    "mp4",
    "webm",
    "animatedWebp",
  ];
  return fields.every((field) => {
    const value = preview[field];
    if (value === undefined) return true;
    return isNonEmptyString(value) && isAllowedMediaUrl(value, deliveryOrigin);
  });
}

function parseFilm(value: unknown, deliveryOrigin: URL): Film | null {
  if (!isRecord(value)) return null;
  if (!isNonEmptyString(value.id)) return null;
  if (!isNonEmptyString(value.videoId)) return null;
  if (!isNonEmptyString(value.title)) return null;
  if (!isPositiveNumber(value.durationSeconds)) return null;
  if (!isPositiveNumber(value.width)) return null;
  if (!isPositiveNumber(value.height)) return null;
  if (!isAsset(value.poster)) return null;
  if (!isValidPreview(value.preview, deliveryOrigin)) return null;

  const film: Film = {
    id: value.id,
    videoId: value.videoId,
    title: value.title,
    durationSeconds: value.durationSeconds,
    width: value.width,
    height: value.height,
    poster: value.poster,
  };

  if (typeof value.description === "string") {
    film.description = value.description;
  }

  if (isRecord(value.preview)) {
    film.preview = {};
    if (typeof value.preview.mp4 === "string") film.preview.mp4 = value.preview.mp4;
    if (typeof value.preview.webm === "string") film.preview.webm = value.preview.webm;
    if (typeof value.preview.animatedWebp === "string") {
      film.preview.animatedWebp = value.preview.animatedWebp;
    }
  }

  return film;
}

function parseCollection(input: unknown): VideoCollection {
  if (!isRecord(input) || input.enabled !== true) {
    return DISABLED_COLLECTION;
  }

  const deliveryOrigin = parseDeliveryOrigin(input.deliveryOrigin);
  if (!deliveryOrigin) {
    warnDisabled("missing or invalid deliveryOrigin");
    return DISABLED_COLLECTION;
  }
  const libraryId = input.libraryId;
  if (!isNonEmptyString(libraryId)) {
    warnDisabled("missing libraryId");
    return DISABLED_COLLECTION;
  }
  const featuredId = input.featuredId;
  if (!isNonEmptyString(featuredId)) {
    warnDisabled("missing featuredId");
    return DISABLED_COLLECTION;
  }
  if (!Array.isArray(input.films) || input.films.length === 0) {
    warnDisabled("films is empty");
    return DISABLED_COLLECTION;
  }

  const films: Film[] = [];
  const ids = new Set<string>();
  for (const rawFilm of input.films) {
    const film = parseFilm(rawFilm, deliveryOrigin);
    if (!film) {
      warnDisabled("a film failed validation");
      return DISABLED_COLLECTION;
    }
    if (ids.has(film.id)) {
      warnDisabled(`duplicate film id "${film.id}"`);
      return DISABLED_COLLECTION;
    }
    ids.add(film.id);
    films.push(film);
  }

  if (!ids.has(featuredId)) {
    warnDisabled("featuredId does not match any film id");
    return DISABLED_COLLECTION;
  }

  return {
    enabled: true,
    libraryId,
    deliveryOrigin: deliveryOrigin.toString(),
    featuredId,
    films,
  };
}

function warnDisabled(reason: string): void {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[video-content] Bunny collection disabled: ${reason}`);
  }
}

export const videoCollection: VideoCollection = parseCollection(
  videoJson as unknown,
);

export function isEnabledCollection(
  collection: VideoCollection,
): collection is VideoCollection & { enabled: true } {
  return collection.enabled && collection.films.length > 0;
}

export function getFeaturedFilm(
  collection: VideoCollection,
): Film | undefined {
  return collection.films.find((film) => film.id === collection.featuredId);
}

export function getRemainingFilms(collection: VideoCollection): Film[] {
  return collection.films.filter((film) => film.id !== collection.featuredId);
}
