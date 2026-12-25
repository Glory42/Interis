import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type { MediaType } from "../constants/media-type.constant";
import { MediaTranslationService } from "../services/media-translation.service";
import {
  applyMediaTranslation,
  applyLocalizedGenreNames,
  mediaTranslationKey,
} from "./media-translation.helper";
import type { ArchiveGenreCatalogEntry } from "./media-archive-genres.helper";

type ArchiveGenreLike = {
  id: number | null;
  name: string;
};

type LocalizableArchiveItem = {
  tmdbId: number;
  title: string;
  genres: ArchiveGenreLike[];
  primaryGenre?: string | null;
  translationFallback?: boolean;
};

// Batch-loads overlays for the whole local catalog and applies titles + flags.
export const applyArchiveTranslationOverlays = async <
  TItem extends { tmdbId: number; title: string; translationFallback?: boolean },
>(
  locale: Locale,
  mediaType: MediaType,
  items: TItem[],
): Promise<TItem[]> => {
  if (items.length === 0) {
    return items;
  }
  const overlays = await MediaTranslationService.loadMany(
    locale,
    items.map((item) => ({ mediaType, tmdbId: item.tmdbId })),
  );
  return items.map((item) => {
    const overlay = overlays.get(mediaTranslationKey(mediaType, item.tmdbId, locale)) ?? null;
    const localized = applyMediaTranslation(
      { title: item.title, overview: null, tagline: null },
      overlay,
      locale,
    );
    return {
      ...item,
      title: localized.title,
      translationFallback: localized.translationFallback,
    };
  });
};

// Loads the localized + English TMDB genre catalogs once and localizes every
// item's genre names; primaryGenre follows the localized first genre.
export const localizeLocalArchiveItems = async <
  TItem extends LocalizableArchiveItem & { title: string; translationFallback?: boolean },
>(
  locale: Locale,
  mediaType: MediaType,
  items: TItem[],
): Promise<{
  items: TItem[];
  localizedCatalog: ArchiveGenreCatalogEntry[];
  englishCatalog: ArchiveGenreCatalogEntry[];
}> => {
  const [titleItems, genreResult] = await Promise.all([
    applyArchiveTranslationOverlays(locale, mediaType, items),
    localizeLocalArchiveGenres(mediaType, locale, items),
  ]);
  return {
    items: titleItems.map((item, index) => {
      const localizedGenres = genreResult.items[index];
      return localizedGenres
        ? {
            ...item,
            genres: localizedGenres.genres,
            primaryGenre: localizedGenres.primaryGenre,
          }
        : item;
    }),
    localizedCatalog: genreResult.localizedCatalog,
    englishCatalog: genreResult.englishCatalog,
  };
};

export const localizeLocalArchiveGenres = async <TItem extends LocalizableArchiveItem>(
  mediaType: MediaType,
  locale: Locale,
  items: TItem[],
): Promise<{
  items: TItem[];
  localizedCatalog: ArchiveGenreCatalogEntry[];
  englishCatalog: ArchiveGenreCatalogEntry[];
}> => {
  const [localizedCatalog, englishCatalog] = await Promise.all([
    MediaTranslationService.getGenreCatalog(mediaType, locale),
    locale === DEFAULT_LOCALE
      ? Promise.resolve<ArchiveGenreCatalogEntry[]>([])
      : MediaTranslationService.getGenreCatalog(mediaType, DEFAULT_LOCALE),
  ]);
  const effectiveEnglishCatalog =
    locale === DEFAULT_LOCALE ? localizedCatalog : englishCatalog;
  return {
    items: items.map((item) => {
      const genres = applyLocalizedGenreNames(item.genres, localizedCatalog);
      return {
        ...item,
        genres,
        primaryGenre: genres[0]?.name ?? null,
      };
    }),
    localizedCatalog,
    englishCatalog: effectiveEnglishCatalog,
  };
};
