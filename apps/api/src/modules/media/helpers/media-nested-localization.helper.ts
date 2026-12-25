import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type { MediaType } from "../constants/media-type.constant";
import { MediaTranslationService } from "../services/media-translation.service";
import {
  applyTitleTranslation,
  mediaTranslationKey,
  type MediaTranslationFields,
} from "./media-translation.helper";

export type MediaOverlayMap = Map<string, MediaTranslationFields>;

export type MediaTitleRef = {
  mediaType: MediaType;
  tmdbId: number | null | undefined;
};

const hasFiniteTmdbId = (tmdbId: number | null | undefined): tmdbId is number =>
  typeof tmdbId === "number" && Number.isInteger(tmdbId) && tmdbId > 0;

// One batched overlay query for every title a response embeds. Default locale
// skips the DB entirely.
export const loadMediaOverlays = async (
  locale: Locale,
  refs: MediaTitleRef[],
): Promise<MediaOverlayMap> => {
  if (locale === DEFAULT_LOCALE) {
    return new Map();
  }
  const uniqueRefs = new Map<string, { mediaType: MediaType; tmdbId: number }>();
  for (const ref of refs) {
    if (!hasFiniteTmdbId(ref.tmdbId)) {
      continue;
    }
    uniqueRefs.set(`${ref.mediaType}:${ref.tmdbId}`, {
      mediaType: ref.mediaType,
      tmdbId: ref.tmdbId,
    });
  }
  if (uniqueRefs.size === 0) {
    return new Map();
  }

  const rows = await MediaTranslationService.loadMany(locale, [...uniqueRefs.values()]);
  const overlays: MediaOverlayMap = new Map();
  for (const [key, row] of rows) {
    overlays.set(key, {
      title: row.title,
      overview: row.overview,
      tagline: row.tagline,
    });
  }
  return overlays;
};

export const localizeTitleValue = (input: {
  locale: Locale;
  overlays: MediaOverlayMap;
  mediaType: MediaType;
  tmdbId: number | null | undefined;
  title: string | null | undefined;
}): { title: string | null; translationFallback: boolean } => {
  if (input.title === null || input.title === undefined) {
    return { title: input.title ?? null, translationFallback: false };
  }
  if (!hasFiniteTmdbId(input.tmdbId)) {
    return { title: input.title, translationFallback: false };
  }
  const overlay =
    input.overlays.get(
      mediaTranslationKey(input.mediaType, input.tmdbId, input.locale),
    ) ?? null;
  return applyTitleTranslation(input.title, overlay, input.locale);
};

// Localizes a cached Film/Series-shaped object (title/overview/tagline + genres)
// returned inside a write response; locale default leaves all fields unchanged.
export const localizeCachedMediaObject = async <
  T extends {
    tmdbId: number;
    title: string;
    overview?: string | null;
    tagline?: string | null;
    genres?: { id: number; name: string }[] | null;
  },
>(
  media: T,
  mediaType: MediaType,
  locale: Locale,
): Promise<T & { translationFallback: boolean }> => {
  const [localizedItems, genres] = await Promise.all([
    MediaTranslationService.localizeItems(locale, [
      {
        mediaType,
        tmdbId: media.tmdbId,
        title: media.title,
        overview: media.overview,
        tagline: media.tagline,
      },
    ]),
    MediaTranslationService.getLocalizedGenres(mediaType, locale, media.genres ?? []),
  ]);
  const localized = localizedItems[0];
  if (!localized) {
    return { ...media, translationFallback: false };
  }
  return {
    ...media,
    title: localized.title,
    overview: localized.overview,
    tagline: localized.tagline,
    translationFallback: localized.translationFallback,
    genres: genres ?? media.genres,
  };
};
