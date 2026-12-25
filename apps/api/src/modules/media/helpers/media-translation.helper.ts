import { DEFAULT_LOCALE, LOCALES, type Locale } from "@interis/contracts";
import { trimTranslatedText } from "../../../infrastructure/tmdb/tmdb-locale.helper";
import type { MediaType } from "../constants/media-type.constant";

export type MediaTranslationFields = {
  title?: string | null;
  overview?: string | null;
  tagline?: string | null;
};

export type MediaTranslationFieldsByLocale = Partial<
  Record<Locale, Partial<MediaTranslationFields>>
>;

export type MediaTranslationRowValues = {
  mediaType: MediaType;
  tmdbId: number;
  locale: Locale;
  title: string | null;
  overview: string | null;
  tagline: string | null;
};

export type TranslatableMediaText = {
  title: string;
  overview?: string | null;
  tagline?: string | null;
};

export type LocalizedMediaText = {
  title: string;
  overview: string | null;
  tagline: string | null;
  translationFallback: boolean;
};

export const mediaTranslationKey = (
  mediaType: string,
  tmdbId: number,
  locale: Locale,
): string => `${mediaType}:${tmdbId}:${locale}`;

export const hasTranslationFields = (fields: MediaTranslationFields): boolean =>
  trimTranslatedText(fields.title) !== null ||
  trimTranslatedText(fields.overview) !== null ||
  trimTranslatedText(fields.tagline) !== null;

// Converts extracted TMDB translations into overlay rows, skipping the
// canonical English locale and rows with no non-empty fields.
export const buildMediaTranslationRows = (
  mediaType: MediaType,
  tmdbId: number,
  translations: MediaTranslationFieldsByLocale,
): MediaTranslationRowValues[] => {
  const rows: MediaTranslationRowValues[] = [];
  for (const locale of LOCALES) {
    if (locale === DEFAULT_LOCALE) {
      continue;
    }
    const fields = translations[locale];
    if (!fields) {
      continue;
    }
    const row: MediaTranslationRowValues = {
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

// Applies one stored overlay to canonical English text per field; missing
// Turkish fields keep English and set translationFallback for the row.
export const applyMediaTranslation = (
  base: TranslatableMediaText,
  translation: MediaTranslationFields | null | undefined,
  locale: Locale,
): LocalizedMediaText => {
  const baseTitle = trimTranslatedText(base.title) ?? "";
  const baseOverview = trimTranslatedText(base.overview);
  const baseTagline = trimTranslatedText(base.tagline);

  if (locale === DEFAULT_LOCALE) {
    return {
      title: baseTitle,
      overview: baseOverview,
      tagline: baseTagline,
      translationFallback: false,
    };
  }

  const translatedTitle = trimTranslatedText(translation?.title);
  const translatedOverview = trimTranslatedText(translation?.overview);
  const translatedTagline = trimTranslatedText(translation?.tagline);

  const overviewFallback = baseOverview !== null && translatedOverview === null;
  const taglineFallback = baseTagline !== null && translatedTagline === null;
  const titleFallback = baseTitle.length > 0 && translatedTitle === null;

  return {
    title: translatedTitle ?? baseTitle,
    overview: translatedOverview ?? baseOverview,
    tagline: translatedTagline ?? baseTagline,
    translationFallback: titleFallback || overviewFallback || taglineFallback,
  };
};

type StoredGenre = {
  id: number | null;
  name: string;
};

type LocalizedGenre = {
  id: number;
  name: string;
};

// Uses localized TMDB genre names when the id is present in that locale's
// catalog; otherwise keeps the stored English name.
export const applyLocalizedGenreNames = <TGenre extends StoredGenre>(
  storedGenres: TGenre[],
  localizedGenres: LocalizedGenre[],
): TGenre[] => {
  const localizedNameById = new Map(
    localizedGenres.map((genre) => [genre.id, genre.name]),
  );
  return storedGenres.map((genre) => {
    const localizedName = genre.id !== null ? localizedNameById.get(genre.id) : undefined;
    return localizedName ? { ...genre, name: localizedName } : genre;
  });
};

// Title-only localization for user-content surfaces (diary, lists, feed, shelves).
// Missing overlays keep the canonical title and flag the fallback only for real text.
export const applyTitleTranslation = (
  title: string,
  translation: MediaTranslationFields | null | undefined,
  locale: Locale,
): { title: string; translationFallback: boolean } => {
  if (locale === DEFAULT_LOCALE) {
    return { title, translationFallback: false };
  }
  const translatedTitle = trimTranslatedText(translation?.title);
  if (translatedTitle !== null) {
    return { title: translatedTitle, translationFallback: false };
  }
  return { title, translationFallback: trimTranslatedText(title) !== null };
};
