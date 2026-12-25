import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { fetchTMDB } from "./base-client";
import { createCachedTmdbFetcher } from "./tmdb-cache.helper";
import { TMDBSeriesDetailSchema } from "./dto/tv-response.dto";
import type { TMDBSeriesDetail } from "./dto/tv-response.dto";
import {
  getOriginalLanguageVerificationCode,
  normalizeLanguageCode,
  toTmdbLanguage,
  trimTranslatedText,
} from "./tmdb-locale.helper";
import {
  extractSupportedTranslations,
  resolveLocalizedField,
  type ExtractedTmdbTranslations,
} from "./tmdb-translation.helper";

export type SeriesSeasonWithFallback = TMDBSeriesDetail["seasons"][number] & {
  translationFallback?: boolean;
};

export const fetchSeriesDetailRaw = async (
  tmdbId: number,
  language: string,
  includeTranslations: boolean,
) => {
  const data = await fetchTMDB(
    `/tv/${tmdbId}?language=${encodeURIComponent(language)}${includeTranslations ? "&append_to_response=translations" : ""}`,
  );
  const { translations, ...detail } = TMDBSeriesDetailSchema.parse(data);
  return { detail, translations };
};

export const englishSeriesSeasonsWithFallback = (
  seasons: TMDBSeriesDetail["seasons"],
  translationFallback = false,
): SeriesSeasonWithFallback[] =>
  seasons.map((season) => ({ ...season, translationFallback }));

// Merges localized season names over English. Season names are verified against
// the original-language detail when the original is neither English nor the
// target locale; missing localized/verification data falls back to English with
// translationFallback true.
export const mergeLocalizedSeasonNames = (input: {
  englishSeasons: TMDBSeriesDetail["seasons"];
  localizedSeasons: TMDBSeriesDetail["seasons"] | null;
  originalSeasons: TMDBSeriesDetail["seasons"] | null;
  originalLanguage: string | null;
  locale: Locale;
}): SeriesSeasonWithFallback[] => {
  if (input.locale === DEFAULT_LOCALE) {
    return englishSeriesSeasonsWithFallback(input.englishSeasons, false);
  }
  if (!input.localizedSeasons) {
    return englishSeriesSeasonsWithFallback(input.englishSeasons, true);
  }

  const originalLanguage = normalizeLanguageCode(input.originalLanguage);
  if (originalLanguage === null) {
    // Without the series original_language a localized season name cannot be
    // verified as real Turkish instead of an original-language fallback.
    return englishSeriesSeasonsWithFallback(input.englishSeasons, true);
  }
  const requiresOriginalVerification =
    getOriginalLanguageVerificationCode(originalLanguage, input.locale) !== null;
  const localizedBySeasonNumber = new Map(
    input.localizedSeasons.map((season) => [season.season_number, season]),
  );
  const originalBySeasonNumber = new Map(
    (input.originalSeasons ?? []).map((season) => [season.season_number, season]),
  );

  return input.englishSeasons.map((englishSeason) => {
    const localizedSeason = localizedBySeasonNumber.get(englishSeason.season_number) ?? null;
    const originalSeason = input.originalSeasons
      ? originalBySeasonNumber.get(englishSeason.season_number) ?? null
      : null;
    const localizedName = trimTranslatedText(localizedSeason?.name);
    const englishName = trimTranslatedText(englishSeason.name);
    const originalName = trimTranslatedText(originalSeason?.name);

    let name = englishName;
    let translationFallback = false;
    if (requiresOriginalVerification && originalName === null) {
      translationFallback = englishName !== null || localizedName !== null;
    } else {
      const resolved = resolveLocalizedField({
        locale: input.locale,
        localized: localizedSeason?.name,
        english: englishSeason.name,
        original: originalName,
        originalLanguage,
      });
      name = resolved.value ?? englishName;
      translationFallback = resolved.usedFallback;
    }

    const merged: SeriesSeasonWithFallback = {
      ...englishSeason,
      ...(localizedSeason ?? {}),
      name: name ?? englishSeason.name,
      translationFallback,
    };
    return merged;
  });
};

export type TMDBSeriesDetailWithTranslations = Omit<TMDBSeriesDetail, "seasons"> & {
  seasons: SeriesSeasonWithFallback[];
  translations: ExtractedTmdbTranslations;
};

export const getSeriesDetails = createCachedTmdbFetcher(
  async (
    tmdbId: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<TMDBSeriesDetailWithTranslations> => {
    if (locale === DEFAULT_LOCALE) {
      const english = await fetchSeriesDetailRaw(
        tmdbId,
        toTmdbLanguage(DEFAULT_LOCALE),
        true,
      );
      return {
        ...english.detail,
        seasons: englishSeriesSeasonsWithFallback(english.detail.seasons, false),
        translations: extractSupportedTranslations(english.translations),
      };
    }

    const [english, localized] = await Promise.all([
      fetchSeriesDetailRaw(tmdbId, toTmdbLanguage(DEFAULT_LOCALE), true),
      fetchSeriesDetailRaw(tmdbId, toTmdbLanguage(locale), false).catch(() => null),
    ]);
    const originalLanguage = english.detail.original_language;
    const originalVerificationCode = localized
      ? getOriginalLanguageVerificationCode(originalLanguage, locale)
      : null;
    const original = originalVerificationCode
      ? await fetchSeriesDetailRaw(tmdbId, originalVerificationCode, false).catch(
          () => null,
        )
      : null;
    return {
      ...english.detail,
      seasons: mergeLocalizedSeasonNames({
        englishSeasons: english.detail.seasons,
        localizedSeasons: localized?.detail.seasons ?? null,
        originalSeasons: original?.detail.seasons ?? null,
        originalLanguage,
        locale,
      }),
      translations: extractSupportedTranslations(english.translations),
    };
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);
