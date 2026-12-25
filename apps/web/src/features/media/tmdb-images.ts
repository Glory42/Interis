import { translate, type TranslationKey } from "@/features/locale/i18n";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

const placeholderImageUrl = (
  width: number,
  height: number,
  background: string,
  foreground: string,
  labelKey: TranslationKey,
): string => {
  const label = translate(labelKey).replace(/ /g, "+");
  return `https://placehold.co/${width}x${height}/${background}/${foreground}?text=${encodeURI(label)}`;
};

// TMDB artwork for films and TV alike, with a plain placeholder when a title has none.
export const getPosterUrl = (posterPath: string | null | undefined): string =>
  posterPath
    ? `${TMDB_IMAGE_BASE}/w500${posterPath}`
    : placeholderImageUrl(500, 750, "151515", "8a8a8a", "media.placeholders.poster");

export const getBackdropUrl = (backdropPath: string | null | undefined): string =>
  backdropPath
    ? `${TMDB_IMAGE_BASE}/w1280${backdropPath}`
    : placeholderImageUrl(1600, 900, "101010", "8a8a8a", "media.placeholders.backdrop");

export const getStillUrl = (stillPath: string | null | undefined): string =>
  stillPath
    ? `${TMDB_IMAGE_BASE}/w500${stillPath}`
    : placeholderImageUrl(400, 225, "101010", "8a8a8a", "media.placeholders.still");

// A person's portrait at the size link previews use (the API's person meta uses the same).
export const getPersonShareImageUrl = (profilePath: string | null | undefined): string | null =>
  profilePath ? `${TMDB_IMAGE_BASE}/h632${profilePath}` : null;
