import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  isLanguageForLocale,
  normalizeLanguageCode,
  toLocaleFromTmdbTranslation,
  toTmdbLanguage,
  trimTranslatedText,
} from "./tmdb-locale.helper";

export type TmdbTranslationFields = {
  title: string | null;
  overview: string | null;
  tagline: string | null;
};

// Keyed only by supported non-default locales; canonical English lives on movie/tv_series.
export type ExtractedTmdbTranslations = Partial<Record<Locale, TmdbTranslationFields>>;

type TranslationRowInput = {
  language?: string | null;
  iso_639_1?: string | null;
  data?: {
    title?: string | null;
    name?: string | null;
    overview?: string | null;
    tagline?: string | null;
  } | null;
};

type TranslationBlockInput = {
  translations?: TranslationRowInput[] | null;
} | null | undefined;

// Keeps only real non-empty rows for supported non-default locales: trims fields,
// drops empty strings and ignores English/unsupported rows.
export const extractSupportedTranslations = (
  block: TranslationBlockInput,
): ExtractedTmdbTranslations => {
  const extracted: ExtractedTmdbTranslations = {};

  for (const row of block?.translations ?? []) {
    const locale = toLocaleFromTmdbTranslation({
      language: row.language,
      iso639: row.iso_639_1,
    });
    if (!locale || locale === DEFAULT_LOCALE) {
      continue;
    }

    const fields: TmdbTranslationFields = {
      title: trimTranslatedText(row.data?.title ?? row.data?.name),
      overview: trimTranslatedText(row.data?.overview),
      tagline: trimTranslatedText(row.data?.tagline),
    };
    if (fields.title === null && fields.overview === null && fields.tagline === null) {
      continue;
    }

    const existing = extracted[locale];
    extracted[locale] = existing
      ? {
          title: existing.title ?? fields.title,
          overview: existing.overview ?? fields.overview,
          tagline: existing.tagline ?? fields.tagline,
        }
      : fields;
  }

  return extracted;
};

export type LocalizedFieldResolution = {
  value: string | null;
  usedFallback: boolean;
};

// Picks a localized field only when it is real translated text. Same text as English,
// or as the original language for a non-English/non-locale original, is TMDB's fallback
// and is replaced with the English value plus a fallback signal.
export const resolveLocalizedField = (input: {
  locale: Locale;
  localized: string | null | undefined;
  english: string | null | undefined;
  original?: string | null | undefined;
  originalLanguage?: string | null | undefined;
}): LocalizedFieldResolution => {
  const localized = trimTranslatedText(input.localized);
  const english = trimTranslatedText(input.english);
  const originalLanguage = normalizeLanguageCode(input.originalLanguage);
  const localeIsOriginalLanguage = isLanguageForLocale(originalLanguage, input.locale);

  if (input.locale === DEFAULT_LOCALE) {
    return { value: english, usedFallback: false };
  }
  if (localized === null) {
    return { value: english, usedFallback: english !== null };
  }
  if (!localeIsOriginalLanguage && english !== null && localized === english) {
    return { value: english, usedFallback: true };
  }

  const original = trimTranslatedText(input.original);
  if (original !== null && localized === original && !localeIsOriginalLanguage) {
    return { value: english, usedFallback: true };
  }

  return { value: localized, usedFallback: false };
};

export type LocalizedListMediaItem = {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  original_title?: string;
  original_name?: string;
  original_language?: string;
};

export type MergeLocalizedListOptions<T extends LocalizedListMediaItem> = {
  locale: Locale;
  titleField: "title" | "name";
  originalTitleField: "original_title" | "original_name";
  getKey?: (item: T) => string | number;
  originalItems?: T[];
  originalItemsByLanguage?: Partial<Record<string, T[]>>;
};

type ListVerificationInput<T extends LocalizedListMediaItem> = {
  localizedItems: T[];
  englishItems: T[];
  locale: Locale;
  titleField: "title" | "name";
  originalTitleField: "original_title" | "original_name";
  getKey?: (item: T) => string | number;
};

const needsOriginalLanguageCheck = (language: string | null, locale: Locale): boolean =>
  language !== null && !isLanguageForLocale(language, DEFAULT_LOCALE) && !isLanguageForLocale(language, locale);

// Languages whose original-language response is needed to verify a localized
// title/overview before trusting it as Turkish.
export const getListOriginalVerificationLanguages = <T extends LocalizedListMediaItem>(
  input: ListVerificationInput<T>,
): string[] => {
  const getKey = input.getKey ?? ((item: T) => item.id);
  const englishByKey = new Map(input.englishItems.map((item) => [getKey(item), item]));
  const languages = new Set<string>();

  for (const localizedItem of input.localizedItems) {
    const englishItem = englishByKey.get(getKey(localizedItem));
    if (!englishItem) {
      continue;
    }
    const language = normalizeLanguageCode(
      localizedItem.original_language ?? englishItem.original_language,
    );
    if (!needsOriginalLanguageCheck(language, input.locale) || language === null) {
      continue;
    }
    const localizedTitle = trimTranslatedText(localizedItem[input.titleField]);
    const englishTitle = trimTranslatedText(englishItem[input.titleField]);
    const originalTitle = trimTranslatedText(
      localizedItem[input.originalTitleField] ?? englishItem[input.originalTitleField],
    );
    const localizedOverview = trimTranslatedText(localizedItem.overview);
    const englishOverview = trimTranslatedText(englishItem.overview);
    const needsOverviewCheck =
      localizedOverview !== null && localizedOverview !== englishOverview;
    const needsTitleCheck =
      localizedTitle !== null &&
      localizedTitle !== englishTitle &&
      localizedTitle !== originalTitle &&
      originalTitle === null;
    if (needsOverviewCheck || needsTitleCheck) {
      languages.add(language);
    }
  }

  return [...languages];
};

export const fetchListOriginalVerificationItems = async <
  T extends LocalizedListMediaItem,
>(input: ListVerificationInput<T> & {
  fetchList: (language: string) => Promise<T[]>;
}): Promise<Partial<Record<string, T[]>>> => {
  const languages = getListOriginalVerificationLanguages(input);
  if (languages.length === 0) return {};
  const entries = await Promise.all(
    languages.map(async (language) => [language, await input.fetchList(language).catch(() => [])] as const),
  );
  const byLanguage: Partial<Record<string, T[]>> = {};
  for (const [language, items] of entries) {
    byLanguage[language] = items;
  }
  return byLanguage;
};

export const mergeLocalizedMediaItems = <T extends LocalizedListMediaItem>(
  localizedItems: T[],
  englishItems: T[],
  options: MergeLocalizedListOptions<T>,
): Array<T & { translationFallback: boolean }> => {
  const getKey = options.getKey ?? ((item: T) => item.id);
  const englishByKey = new Map(englishItems.map((item) => [getKey(item), item]));
  const originalByKey = new Map((options.originalItems ?? []).map((item) => [getKey(item), item]));
  const originalByLanguageKey = new Map<string, T>();
  for (const [language, items] of Object.entries(options.originalItemsByLanguage ?? {})) {
    for (const item of items ?? []) {
      originalByLanguageKey.set(`${language}:${getKey(item)}`, item);
    }
  }

  const mergedItems: Array<T & { translationFallback: boolean }> = [];

  for (const localizedItem of localizedItems) {
    const key = getKey(localizedItem);
    const englishItem = englishByKey.get(key);
    if (!englishItem) {
      // No canonical English row: drop non-Turkish originals rather than presenting fallbacks as Turkish.
      if (
        options.locale !== DEFAULT_LOCALE &&
        isLanguageForLocale(
          normalizeLanguageCode(localizedItem.original_language),
          options.locale,
        )
      ) {
        mergedItems.push({ ...localizedItem, translationFallback: false });
      }
      continue;
    }

    const originalLanguage =
      localizedItem.original_language ?? englishItem.original_language;
    const normalizedOriginalLanguage = normalizeLanguageCode(originalLanguage);
    const originalItem =
      options.originalItemsByLanguage !== undefined
        ? originalByLanguageKey.get(`${normalizedOriginalLanguage ?? ""}:${key}`) ?? null
        : originalByKey.get(key) ?? null;
    const needsOriginalVerification = needsOriginalLanguageCheck(
      normalizedOriginalLanguage,
      options.locale,
    );
    const localizedTitle = trimTranslatedText(localizedItem[options.titleField]);
    const originalTitle = trimTranslatedText(
      originalItem ? originalItem[options.titleField] : undefined,
    ) ?? trimTranslatedText(
      localizedItem[options.originalTitleField] ?? englishItem[options.originalTitleField],
    );
    const englishTitle = trimTranslatedText(englishItem[options.titleField]);

    const titleResolution =
      needsOriginalVerification && originalTitle === null
        ? {
            value: englishTitle,
            usedFallback: englishTitle !== null || localizedTitle !== null,
          }
        : resolveLocalizedField({
            locale: options.locale,
            localized: localizedItem[options.titleField],
            english: englishItem[options.titleField],
            original: originalTitle,
            originalLanguage,
          });

    const originalOverview = trimTranslatedText(originalItem?.overview);
    let overviewResolution = needsOriginalVerification && originalOverview === null
      ? {
          value: trimTranslatedText(englishItem.overview),
          usedFallback:
            trimTranslatedText(englishItem.overview) !== null ||
            trimTranslatedText(localizedItem.overview) !== null,
        }
      : resolveLocalizedField({
          locale: options.locale,
          localized: localizedItem.overview,
          english: englishItem.overview,
          original: originalOverview,
          originalLanguage,
        });

    // When the localized title is the original-language fallback, the rest of that
    // TMDB row is untranslated too; never surface its overview as Turkish.
    const localizedIsOriginalFallback =
      options.locale !== DEFAULT_LOCALE &&
      localizedTitle !== null &&
      originalTitle !== null &&
      localizedTitle === originalTitle &&
      !isLanguageForLocale(normalizedOriginalLanguage, options.locale) &&
      localizedTitle !== englishTitle;
    if (localizedIsOriginalFallback) {
      const englishOverview = trimTranslatedText(englishItem.overview);
      overviewResolution = {
        value: englishOverview,
        usedFallback: englishOverview !== null || overviewResolution.usedFallback,
      };
    }

    const merged: T & { translationFallback: boolean } = {
      ...englishItem,
      ...localizedItem,
      translationFallback: titleResolution.usedFallback || overviewResolution.usedFallback,
    };
    Object.assign(merged, {
      [options.titleField]: titleResolution.value ?? englishTitle ?? "",
      overview: overviewResolution.value ?? trimTranslatedText(englishItem.overview) ?? "",
    });

    mergedItems.push(merged);
  }

  return mergedItems;
};

export const mergeLocalizedListPage = async <
  T extends LocalizedListMediaItem,
  TPage extends { results: T[] },
>(input: {
  locale: Locale;
  titleField: "title" | "name";
  originalTitleField: "original_title" | "original_name";
  localized: TPage;
  localizedResults: T[];
  englishResults: T[];
  fetchOriginalList: (language: string) => Promise<T[]>;
}): Promise<Omit<TPage, "results"> & { results: Array<T & { translationFallback: boolean }> }> => {
  const originalItemsByLanguage = await fetchListOriginalVerificationItems({
    localizedItems: input.localizedResults,
    englishItems: input.englishResults,
    locale: input.locale,
    titleField: input.titleField,
    originalTitleField: input.originalTitleField,
    fetchList: input.fetchOriginalList,
  });
  const results = mergeLocalizedMediaItems(input.localizedResults, input.englishResults, {
    locale: input.locale,
    titleField: input.titleField,
    originalTitleField: input.originalTitleField,
    originalItemsByLanguage,
  });
  return { ...input.localized, results };
};

export const fetchLocalizedTmdbList = async <T extends LocalizedListMediaItem>(input: {
  locale: Locale;
  titleField: "title" | "name";
  originalTitleField: "original_title" | "original_name";
  fetchList: (language: string) => Promise<T[]>;
  getKey?: (item: T) => string | number;
}): Promise<Array<T & { translationFallback: boolean }>> => {
  if (input.locale === DEFAULT_LOCALE) {
    const english = await input.fetchList(toTmdbLanguage(DEFAULT_LOCALE));
    return english.map((item) => ({ ...item, translationFallback: false }));
  }

  const [localized, english] = await Promise.all([
    input.fetchList(toTmdbLanguage(input.locale)),
    input.fetchList(toTmdbLanguage(DEFAULT_LOCALE)),
  ]);
  const originalItemsByLanguage = await fetchListOriginalVerificationItems({
    localizedItems: localized,
    englishItems: english,
    locale: input.locale,
    titleField: input.titleField,
    originalTitleField: input.originalTitleField,
    getKey: input.getKey,
    fetchList: input.fetchList,
  });

  return mergeLocalizedMediaItems(localized, english, {
    locale: input.locale,
    titleField: input.titleField,
    originalTitleField: input.originalTitleField,
    getKey: input.getKey,
    originalItemsByLanguage,
  });
};
