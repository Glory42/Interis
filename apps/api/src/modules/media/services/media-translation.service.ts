import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { getFilmGenres } from "../../../infrastructure/tmdb/films";
import { getSeriesGenres } from "../../../infrastructure/tmdb/tv";
import type { MediaType } from "../constants/media-type.constant";
import {
  applyLocalizedGenreNames,
  applyMediaTranslation,
  buildMediaTranslationRows,
  mediaTranslationKey,
  type LocalizedMediaText,
  type MediaTranslationFields,
  type MediaTranslationFieldsByLocale,
  type TranslatableMediaText,
} from "../helpers/media-translation.helper";
import {
  MediaTranslationRepository,
  type MediaTranslationRef,
  type MediaTranslationRow,
  type MediaTranslationUpsert,
} from "../repositories/media-translation.repository";

export type { MediaTranslationFieldsByLocale } from "../helpers/media-translation.helper";

export type TranslatableMediaItem = MediaTranslationRef & TranslatableMediaText;

export class MediaTranslationService {
  static async hasTranslations(mediaType: MediaType, tmdbId: number): Promise<boolean> {
    return MediaTranslationRepository.existsForTitle(mediaType, tmdbId);
  }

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
    const rows: MediaTranslationUpsert[] = buildMediaTranslationRows(
      mediaType,
      tmdbId,
      translations,
    );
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
    const rows = buildMediaTranslationRows(mediaType, tmdbId, translations);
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

  static async getGenreCatalog(
    mediaType: MediaType,
    locale: Locale,
  ): Promise<Array<{ id: number; name: string }>> {
    try {
      return mediaType === "movie"
        ? await getFilmGenres(locale)
        : await getSeriesGenres(locale);
    } catch {
      return [];
    }
  }

  static async getLocalizedGenres<TGenre extends { id: number | null; name: string }>(
    mediaType: MediaType,
    locale: Locale,
    storedGenres: TGenre[],
  ): Promise<TGenre[]> {
    if (locale === DEFAULT_LOCALE || storedGenres.length === 0) {
      return storedGenres;
    }
    const catalog = await MediaTranslationService.getGenreCatalog(mediaType, locale);
    return applyLocalizedGenreNames(storedGenres, catalog);
  }
}
