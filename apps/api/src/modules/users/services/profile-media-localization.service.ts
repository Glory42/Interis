import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  loadMediaOverlays,
  localizeTitleValue,
} from "../../media/helpers/media-nested-localization.helper";
import type { MediaType } from "../../media/constants/media-type.constant";

const toMediaType = (mediaType: string): MediaType =>
  mediaType === "tv" || mediaType === "serial" ? "tv" : "movie";

type TitledMediaItem = {
  tmdbId: number | null;
  title: string | null;
  mediaType: string;
};

// Localizes flat title/year rows (profile reviews list, shelves, liked-reviews).
export const localizeTitledMediaItems = async <
  T extends TitledMediaItem,
>(
  items: T[],
  locale: Locale,
): Promise<Array<T & { translationFallback: boolean }>> => {
  if (locale === DEFAULT_LOCALE || items.length === 0) {
    return items.map((item) => ({ ...item, translationFallback: false }));
  }
  const overlays = await loadMediaOverlays(
    locale,
    items.map((item) => ({
      mediaType: toMediaType(item.mediaType),
      tmdbId: item.tmdbId,
    })),
  );
  return items.map((item) => {
    const localized = localizeTitleValue({
      locale,
      overlays,
      mediaType: toMediaType(item.mediaType),
      tmdbId: item.tmdbId,
      title: item.title,
    });
    return {
      ...item,
      title: localized.title,
      translationFallback: localized.translationFallback,
    };
  });
};

export const localizeLikedReviewItems = async <
  T extends { mediaType: string; mediaTmdbId: number | null; mediaTitle: string | null },
>(
  items: T[],
  locale: Locale,
): Promise<Array<T & { translationFallback: boolean }>> => {
  if (locale === DEFAULT_LOCALE || items.length === 0) {
    return items.map((item) => ({ ...item, translationFallback: false }));
  }
  const overlays = await loadMediaOverlays(
    locale,
    items.map((item) => ({
      mediaType: toMediaType(item.mediaType),
      tmdbId: item.mediaTmdbId,
    })),
  );
  return items.map((item) => {
    const localized = localizeTitleValue({
      locale,
      overlays,
      mediaType: toMediaType(item.mediaType),
      tmdbId: item.mediaTmdbId,
      title: item.mediaTitle,
    });
    return {
      ...item,
      mediaTitle: localized.title,
      translationFallback: localized.translationFallback,
    };
  });
};

export const localizeProfileDiaryItems = async <
  T extends {
    mediaType: string;
    media: { tmdbId: number; title: string; translationFallback?: boolean };
  },
>(
  items: T[],
  locale: Locale,
): Promise<Array<Omit<T, "media"> & { media: T["media"] & { translationFallback: boolean } }>> => {
  if (locale === DEFAULT_LOCALE || items.length === 0) {
    return items.map((item) => ({
      ...item,
      media: { ...item.media, translationFallback: false },
    }));
  }
  const overlays = await loadMediaOverlays(
    locale,
    items.map((item) => ({
      mediaType: toMediaType(item.mediaType),
      tmdbId: item.media.tmdbId,
    })),
  );
  return items.map((item) => {
    const localized = localizeTitleValue({
      locale,
      overlays,
      mediaType: toMediaType(item.mediaType),
      tmdbId: item.media.tmdbId,
      title: item.media.title,
    });
    return {
      ...item,
      media: {
        ...item.media,
        title: localized.title ?? item.media.title,
        translationFallback: localized.translationFallback,
      },
    };
  });
};
