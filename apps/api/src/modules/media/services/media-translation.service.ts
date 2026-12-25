import { DEFAULT_LOCALE, LOCALES, type Locale } from "@interis/contracts";
import { getFilmGenres } from "../../../infrastructure/tmdb/films";
import { trimTranslatedText } from "../../../infrastructure/tmdb/tmdb-locale.helper";
import { getSeriesGenres } from "../../../infrastructure/tmdb/tv";
import type { MediaType } from "../constants/media-type.constant";
import {
  applyLocalizedGenreNames,
  applyMediaTranslation,
  hasTranslationFields,
  mediaTranslationKey,
  type LocalizedMediaText,
  type MediaTranslationFields,
  type TranslatableMediaText,
} from "../helpers/media-translation.helper";
import {
  MediaTranslationRepository,
  type MediaTranslationRef,
  type MediaTranslationRow,
  type MediaTranslationUpsert,
} from "../repositories/media-translation.repository";

export type MediaTranslationFieldsByLocale = Partial<
  Record<Locale, Partial<MediaTranslationFields>>
>;

export type TranslatableMediaItem = MediaTranslationRef & TranslatableMediaText;

const buildTranslationRows = (
  mediaType: MediaType,
  tmdbId: number,
  translations: MediaTranslationFieldsByLocale,
): MediaTranslationUpsert[] => {
  const rows: MediaTranslationUpsert[] = [];
  for (const locale of LOCALES) {
    if (locale === DEFAULT_LOCALE) {
      continue;
    }
    const fields = translations[locale];
    if (!fields) {
      continue;
    }
    const row: MediaTranslationUpsert = {
      mediaType,
      tmdbId,
      locale,
      title: trimTranslatedText(fields.title),
      overview: trimTranslatedText(fields.overview),
      tagline: trimTranslatedText(fields.tagline),
    };
    if (hasTranslationFields(row)) {
      rows.push(row);
    }
  }
  return rows;
};

export class MediaTranslationService {
  static async loadMany(
    locale: Locale,
    refs: MediaTranslationRef[],
  ): Promise<Map<string, MediaTranslationRow>> {
    if (locale === DEFAULT_LOCALE) {
      return new Map();
    }
    return MediaTranslationRepository.findMany(locale, refs);
  }

  // Batch-loads overlays for a page of media items (at most one query per media
  // type), then maps each item once with its overlay applied.
  static async applyToItems<TItem extends TranslatableMediaItem, TResult>(
    locale: Locale,
    items: TItem[],
    apply: (item: TItem, overlay: MediaTranslationFields | null) => TResult,
  ): Promise<TResult[]> {
    const overlays = await MediaTranslationService.loadMany(locale, items);
    return items.map((item) => {
      const overlayRow = overlays.get(
        mediaTranslationKey(item.mediaType, item.tmdbId, locale),
      );
      return apply(item, overlayRow ?? null);
    });
  }

  static async localizeItems<TItem extends TranslatableMediaItem>(
    locale: Locale,
    items: TItem[],
  ): Promise<Array<Omit<TItem, "title" | "overview" | "tagline"> & LocalizedMediaText>> {
    const overlays = await MediaTranslationService.loadMany(locale, items);
    return items.map((item) => {
      const overlayRow = overlays.get(
        mediaTranslationKey(item.mediaType, item.tmdbId, locale),
      );
      const localized = applyMediaTranslation(item, overlayRow ?? null, locale);
      return { ...item, ...localized };
    });
  }

  static async saveTranslations(
    mediaType: MediaType,
    tmdbId: number,
    translations: MediaTranslationFieldsByLocale,
  ): Promise<number> {
    const rows = buildTranslationRows(mediaType, tmdbId, translations);
    if (rows.length === 0) {
      return 0;
    }
    return MediaTranslationRepository.upsertMany(rows);
  }

  // Idempotent write for fresh cached titles missing overlays.
  static async ensureTranslations(
    mediaType: MediaType,
    tmdbId: number,
    translations: MediaTranslationFieldsByLocale,
  ): Promise<number> {
    return MediaTranslationService.saveTranslations(mediaType, tmdbId, translations);
  }

  // Replaces overlays with the latest extraction; an empty extraction removes
  // any stale rows for that title.
  static async refreshTranslations(
    mediaType: MediaType,
    tmdbId: number,
    translations: MediaTranslationFieldsByLocale,
  ): Promise<number> {
    const rows = buildTranslationRows(mediaType, tmdbId, translations);
    if (rows.length === 0) {
      return MediaTranslationRepository.deleteByTmdbIds(mediaType, [tmdbId]);
    }
    return MediaTranslationRepository.upsertMany(rows);
  }

  static async deleteForTmdbIds(
    mediaType: MediaType,
    tmdbIds: number[],
  ): Promise<number> {
    return MediaTranslationRepository.deleteByTmdbIds(mediaType, tmdbIds);
  }

  static async getLocalizedGenres<TGenre extends { id: number | null; name: string }>(
    mediaType: MediaType,
    locale: Locale,
    storedGenres: TGenre[],
  ): Promise<TGenre[]> {
    if (locale === DEFAULT_LOCALE || storedGenres.length === 0) {
      return storedGenres;
    }
    try {
      const catalog =
        mediaType === "movie"
          ? await getFilmGenres(locale)
          : await getSeriesGenres(locale);
      return applyLocalizedGenreNames(storedGenres, catalog);
    } catch {
      return storedGenres;
    }
  }
}
