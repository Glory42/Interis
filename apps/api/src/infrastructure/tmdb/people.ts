import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { fetchTMDB } from "./base-client";
import { createCachedTmdbFetcher } from "./tmdb-cache.helper";
import {
  isLanguageForLocale,
  normalizeLanguageCode,
  toTmdbLanguage,
  trimTranslatedText,
} from "./tmdb-locale.helper";
import { resolveLocalizedField } from "./tmdb-translation.helper";
import {
  TMDBPersonCombinedCreditsSchema,
  TMDBPersonDetailSchema,
  TMDBPersonExternalIdsSchema,
  TMDBPersonImagesSchema,
} from "./dto/people-response.dto";
import type {
  TMDBPersonCombinedCredits,
  TMDBPersonDetail,
  TMDBPersonExternalIds,
  TMDBPersonImages,
} from "./dto/people-response.dto";

export type {
  TMDBPersonCombinedCredits,
  TMDBPersonDetail,
  TMDBPersonExternalIds,
  TMDBPersonImages,
} from "./dto/people-response.dto";

export type TMDBPersonDetailWithFallback = TMDBPersonDetail & {
  translationFallback: boolean;
};

export type TMDBPersonCombinedCreditsWithFallback = {
  cast: Array<
    TMDBPersonCombinedCredits["cast"][number] & { translationFallback: boolean }
  >;
  crew: Array<
    TMDBPersonCombinedCredits["crew"][number] & { translationFallback: boolean }
  >;
};

// Credit lists for prolific people are large; keep this cache smaller than the default.
const PERSON_CACHE_OPTIONS = { maxEntries: 200 };

const fetchPersonDetail = async (
  tmdbPersonId: number,
  language: string,
): Promise<TMDBPersonDetail> => {
  const data = await fetchTMDB(
    `/person/${tmdbPersonId}?language=${encodeURIComponent(language)}`,
  );
  return TMDBPersonDetailSchema.parse(data);
};

// TMDB returns the English biography (or an empty string) for language=tr-TR
// when a Turkish biography is missing; keep English and flag the fallback.
export const getPersonDetails = createCachedTmdbFetcher(
  async (
    tmdbPersonId: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<TMDBPersonDetailWithFallback> => {
    if (locale === DEFAULT_LOCALE) {
      const english = await fetchPersonDetail(tmdbPersonId, toTmdbLanguage(DEFAULT_LOCALE));
      return { ...english, translationFallback: false };
    }

    const [localized, english] = await Promise.all([
      fetchPersonDetail(tmdbPersonId, toTmdbLanguage(locale)),
      fetchPersonDetail(tmdbPersonId, toTmdbLanguage(DEFAULT_LOCALE)),
    ]);
    const biography = resolveLocalizedField({
      locale,
      localized: localized.biography,
      english: english.biography,
    });

    return {
      ...english,
      ...localized,
      biography:
        biography.value ?? trimTranslatedText(english.biography) ?? "",
      translationFallback: biography.usedFallback,
    };
  },
  {
    ...PERSON_CACHE_OPTIONS,
    keyFn: (tmdbPersonId: number, locale: Locale = DEFAULT_LOCALE) =>
      `${tmdbPersonId}:${locale}`,
  },
);

type CreditLike = {
  id: number;
  media_type: "movie" | "tv";
  title: string;
  name: string;
  overview: string;
  original_title: string;
  original_name: string;
  original_language?: string;
};

const creditKey = (credit: CreditLike): string => `${credit.media_type}:${credit.id}`;

const buildCreditQueues = <TCredit extends CreditLike>(
  credits: TCredit[],
  language?: string,
): Map<string, TCredit[]> => {
  const prefix = language ? `${language}:` : "";
  const queues = new Map<string, TCredit[]>();
  for (const credit of credits) {
    const key = `${prefix}${creditKey(credit)}`;
    queues.set(key, [...(queues.get(key) ?? []), credit]);
  }
  return queues;
};

const getCreditVerificationLanguages = (
  localizedCredits: CreditLike[],
  englishCredits: CreditLike[],
  locale: Locale,
): string[] => {
  const englishByKey = new Map(
    englishCredits.map((credit) => [creditKey(credit), credit]),
  );
  const languages = new Set<string>();
  for (const credit of localizedCredits) {
    const language = normalizeLanguageCode(credit.original_language);
    if (
      language === null ||
      isLanguageForLocale(language, DEFAULT_LOCALE) ||
      isLanguageForLocale(language, locale)
    ) {
      continue;
    }
    const english = englishByKey.get(creditKey(credit));
    const localizedOverview = trimTranslatedText(credit.overview);
    const englishOverview = trimTranslatedText(english?.overview);
    const localizedTitle = trimTranslatedText(
      credit.media_type === "movie" ? credit.title : credit.name,
    );
    const englishTitle = trimTranslatedText(
      credit.media_type === "movie" ? english?.title : english?.name,
    );
    const originalTitle = trimTranslatedText(
      credit.media_type === "movie" ? credit.original_title : credit.original_name,
    );
    const needsOverviewCheck =
      localizedOverview !== null && localizedOverview !== englishOverview;
    const needsTitleCheck =
      localizedTitle !== null && localizedTitle !== englishTitle && originalTitle === null;
    if (needsOverviewCheck || needsTitleCheck) {
      languages.add(language);
    }
  }
  return [...languages];
};

const mergeCredit = <TCredit extends CreditLike>(
  localized: TCredit,
  english: TCredit,
  original: TCredit | null,
  locale: Locale,
): TCredit & { translationFallback: boolean } => {
  const originalLanguage = normalizeLanguageCode(
    localized.original_language ?? english.original_language,
  );
  const needsOriginal =
    originalLanguage !== null &&
    !isLanguageForLocale(originalLanguage, DEFAULT_LOCALE) &&
    !isLanguageForLocale(originalLanguage, locale);

  const resolveField = (input: {
    localizedValue: string;
    englishValue: string;
    originalFieldValue?: string;
    originalResponseValue?: string;
  }) => {
    const localizedValue = trimTranslatedText(input.localizedValue);
    const englishValue = trimTranslatedText(input.englishValue);
    const original = trimTranslatedText(
      input.originalResponseValue ?? input.originalFieldValue,
    );
    if (needsOriginal && original === null) {
      return {
        value: englishValue,
        usedFallback: englishValue !== null || localizedValue !== null,
      };
    }
    return resolveLocalizedField({
      locale,
      localized: input.localizedValue,
      english: input.englishValue,
      original,
      originalLanguage,
    });
  };

  const title = resolveField({
    localizedValue: localized.title,
    englishValue: english.title,
    originalFieldValue: localized.original_title || english.original_title,
    originalResponseValue: original?.title,
  });
  const name = resolveField({
    localizedValue: localized.name,
    englishValue: english.name,
    originalFieldValue: localized.original_name || english.original_name,
    originalResponseValue: original?.name,
  });
  const overview = resolveField({
    localizedValue: localized.overview,
    englishValue: english.overview,
    originalResponseValue: original?.overview,
  });
  const titleFallback =
    localized.media_type === "movie" ? title.usedFallback : name.usedFallback;

  const merged: TCredit & { translationFallback: boolean } = {
    ...english,
    ...localized,
    translationFallback: titleFallback || overview.usedFallback,
  };
  Object.assign(merged, {
    title: title.value ?? trimTranslatedText(english.title) ?? "",
    name: name.value ?? trimTranslatedText(english.name) ?? "",
    overview: overview.value ?? trimTranslatedText(english.overview) ?? "",
  });
  return merged;
};

const mergeCreditList = <TCredit extends CreditLike>(
  localized: TCredit[],
  english: TCredit[],
  originalQueues: Map<string, TCredit[]>,
  locale: Locale,
): Array<TCredit & { translationFallback: boolean }> => {
  const englishQueues = buildCreditQueues(english);
  const merged: Array<TCredit & { translationFallback: boolean }> = [];
  for (const localizedCredit of localized) {
    const key = creditKey(localizedCredit);
    const englishCredit = englishQueues.get(key)?.shift();
    if (!englishCredit) {
      // Without a canonical English credit, keep only Turkish originals; drop
      // orphaned localized rows rather than surfacing their fallback text.
      if (
        locale !== DEFAULT_LOCALE &&
        isLanguageForLocale(
          normalizeLanguageCode(localizedCredit.original_language),
          locale,
        )
      ) {
        merged.push({ ...localizedCredit, translationFallback: false });
      }
      continue;
    }
    const language = normalizeLanguageCode(
      localizedCredit.original_language ?? englishCredit.original_language,
    );
    const originalCredit =
      originalQueues.get(`${language ?? ""}:${key}`)?.shift() ?? null;
    merged.push(mergeCredit(localizedCredit, englishCredit, originalCredit, locale));
  }
  return merged;
};

const fetchCombinedCredits = async (
  tmdbPersonId: number,
  language: string,
): Promise<TMDBPersonCombinedCredits> => {
  const data = await fetchTMDB(
    `/person/${tmdbPersonId}/combined_credits?language=${encodeURIComponent(language)}`,
  );
  return TMDBPersonCombinedCreditsSchema.parse(data);
};

export const getPersonCombinedCredits = createCachedTmdbFetcher(
  async (
    tmdbPersonId: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<TMDBPersonCombinedCreditsWithFallback> => {
    if (locale === DEFAULT_LOCALE) {
      const english = await fetchCombinedCredits(
        tmdbPersonId,
        toTmdbLanguage(DEFAULT_LOCALE),
      );
      return {
        cast: english.cast.map((credit) => ({ ...credit, translationFallback: false })),
        crew: english.crew.map((credit) => ({ ...credit, translationFallback: false })),
      };
    }

    const [localized, english] = await Promise.all([
      fetchCombinedCredits(tmdbPersonId, toTmdbLanguage(locale)),
      fetchCombinedCredits(tmdbPersonId, toTmdbLanguage(DEFAULT_LOCALE)),
    ]);
    const verificationLanguages = new Set([
      ...getCreditVerificationLanguages(localized.cast, english.cast, locale),
      ...getCreditVerificationLanguages(localized.crew, english.crew, locale),
    ]);
    const originalResponses = await Promise.all(
      [...verificationLanguages].map(
        async (language) =>
          [
            language,
            await fetchCombinedCredits(tmdbPersonId, language).catch(() => null),
          ] as const,
      ),
    );
    const originalCastQueues = new Map<
      string,
      TMDBPersonCombinedCredits["cast"][number][]
    >();
    const originalCrewQueues = new Map<
      string,
      TMDBPersonCombinedCredits["crew"][number][]
    >();
    for (const [language, response] of originalResponses) {
      if (!response) {
        continue;
      }
      for (const [key, queue] of buildCreditQueues(response.cast, language)) {
        originalCastQueues.set(key, queue);
      }
      for (const [key, queue] of buildCreditQueues(response.crew, language)) {
        originalCrewQueues.set(key, queue);
      }
    }

    return {
      cast: mergeCreditList(localized.cast, english.cast, originalCastQueues, locale),
      crew: mergeCreditList(localized.crew, english.crew, originalCrewQueues, locale),
    };
  },
  {
    ...PERSON_CACHE_OPTIONS,
    keyFn: (tmdbPersonId: number, locale: Locale = DEFAULT_LOCALE) =>
      `${tmdbPersonId}:${locale}`,
  },
);

export const getPersonExternalIds = createCachedTmdbFetcher(
  async (tmdbPersonId: number): Promise<TMDBPersonExternalIds> => {
    const data = await fetchTMDB(`/person/${tmdbPersonId}/external_ids`);
    return TMDBPersonExternalIdsSchema.parse(data);
  },
  PERSON_CACHE_OPTIONS,
);

export const getPersonImages = createCachedTmdbFetcher(
  async (tmdbPersonId: number): Promise<TMDBPersonImages> => {
    const data = await fetchTMDB(`/person/${tmdbPersonId}/images`);
    return TMDBPersonImagesSchema.parse(data);
  },
  PERSON_CACHE_OPTIONS,
);
