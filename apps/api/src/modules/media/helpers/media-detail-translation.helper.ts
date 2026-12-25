import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  getOriginalLanguageVerificationCode,
  isLanguageForLocale,
  normalizeLanguageCode,
  trimTranslatedText,
} from "../../../infrastructure/tmdb/tmdb-locale.helper";
import { resolveLocalizedField } from "../../../infrastructure/tmdb/tmdb-translation.helper";

export type DetailEnglishText = {
  title: string;
  overview: string | null | undefined;
  tagline: string | null | undefined;
};

export type DetailLocalizedSource = {
  title?: string | null;
  overview?: string | null;
  tagline?: string | null;
};

export type DetailLocalizedText = {
  title: string;
  overview: string | null;
  tagline: string | null;
  translationFallback: boolean;
};

// Resolves a cached title's detail text for a locale. Only real translated
// fields replace English; when a non-English/non-locale original's text came
// back in the localized slot (TMDB's fallback) the whole localized row is
// rejected so original-language copy is never surfaced as Turkish.
export const resolveLocalizedDetailText = (input: {
  locale: Locale;
  english: DetailEnglishText;
  localized?: DetailLocalizedSource | null;
  originalTitle?: string | null;
  originalOverview?: string | null;
  originalTagline?: string | null;
  originalLanguage?: string | null;
}): DetailLocalizedText => {
  if (input.locale === DEFAULT_LOCALE) {
    return {
      title: input.english.title,
      overview: input.english.overview ?? null,
      tagline: input.english.tagline ?? null,
      translationFallback: false,
    };
  }

  const englishTitle = trimTranslatedText(input.english.title) ?? "";
  const originalLanguage = normalizeLanguageCode(input.originalLanguage);
  const originalTitle = trimTranslatedText(input.originalTitle);
  const localizedTitle = trimTranslatedText(input.localized?.title);

  const localizedIsOriginalFallback =
    localizedTitle !== null &&
    originalTitle !== null &&
    localizedTitle === originalTitle &&
    !isLanguageForLocale(originalLanguage, input.locale) &&
    localizedTitle !== englishTitle;
  const localized = localizedIsOriginalFallback ? null : input.localized;
  const requiresOriginalVerification =
    getOriginalLanguageVerificationCode(originalLanguage, input.locale) !== null;

  const resolveField = (inputField: {
    localized?: string | null;
    english?: string | null;
    original?: string | null;
  }) => {
    const localizedText = trimTranslatedText(inputField.localized);
    const englishText = trimTranslatedText(inputField.english);
    const originalText = trimTranslatedText(inputField.original);
    if (requiresOriginalVerification && originalText === null) {
      return {
        value: englishText,
        usedFallback: englishText !== null || localizedText !== null,
      };
    }
    return resolveLocalizedField({
      locale: input.locale,
      localized: inputField.localized,
      english: inputField.english,
      original: originalText,
      originalLanguage: input.originalLanguage,
    });
  };

  const title = resolveField({
    localized: localized?.title,
    english: input.english.title,
    original: originalTitle,
  });
  const overview = resolveField({
    localized: localized?.overview,
    english: input.english.overview,
    original: input.originalOverview,
  });
  const tagline = resolveField({
    localized: localized?.tagline,
    english: input.english.tagline,
    original: input.originalTagline,
  });

  return {
    title: title.value ?? englishTitle,
    overview: overview.value,
    tagline: tagline.value,
    translationFallback:
      title.usedFallback ||
      overview.usedFallback ||
      tagline.usedFallback ||
      localizedIsOriginalFallback,
  };
};

export const anonymousDetailCacheKey = (input: {
  tmdbId: number;
  reviewsSort: string;
  reviewsPage: number;
  reviewsLimit: number;
  locale?: Locale;
}): string =>
  `${input.tmdbId}:${input.reviewsSort}:${input.reviewsPage}:${input.reviewsLimit}:${input.locale ?? DEFAULT_LOCALE}`;
