import { DEFAULT_LOCALE, LOCALES, type Locale } from "@interis/contracts";

// TMDB language tags for every app locale; translate only through this map.
const TMDB_LANGUAGE_BY_LOCALE = {
  en: "en-US",
  tr: "tr-TR",
} satisfies Record<Locale, string>;

export const toTmdbLanguage = (locale: Locale): string => TMDB_LANGUAGE_BY_LOCALE[locale];

// Maps a TMDB translation row (full tag or bare ISO-639 code) to an app locale.
export const toLocaleFromTmdbTranslation = (input: {
  language?: string | null;
  iso639?: string | null;
}): Locale | null => {
  const language = input.language?.trim().toLowerCase() ?? "";
  const iso639 = input.iso639?.trim().toLowerCase() ?? "";

  for (const locale of LOCALES) {
    if (language === toTmdbLanguage(locale).toLowerCase() || language === locale) {
      return locale;
    }
    if (language.length === 0 && iso639 === locale) {
      return locale;
    }
  }

  return null;
};

export const normalizeLanguageCode = (value: string | null | undefined): string | null => {
  const normalized = value?.trim().toLowerCase() ?? "";
  return normalized.length > 0 ? normalized : null;
};

export const isLanguageForLocale = (
  language: string | null | undefined,
  locale: Locale,
): boolean => {
  const normalized = normalizeLanguageCode(language);
  return normalized === locale || (normalized?.startsWith(`${locale}-`) ?? false);
};

// Returns the TMDB language tag to fetch an original-language verification
// response for, or null when English/Turkish already covers the verification.
export const getOriginalLanguageVerificationCode = (
  originalLanguage: string | null | undefined,
  locale: Locale,
): string | null => {
  const normalized = normalizeLanguageCode(originalLanguage);
  if (
    normalized === null ||
    isLanguageForLocale(normalized, DEFAULT_LOCALE) ||
    isLanguageForLocale(normalized, locale)
  ) {
    return null;
  }
  return normalized;
};

export const trimTranslatedText = (value: string | null | undefined): string | null => {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};
