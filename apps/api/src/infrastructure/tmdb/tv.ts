import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { z } from "zod";
import { fetchTMDB } from "./base-client";
import { createCachedTmdbFetcher } from "./tmdb-cache.helper";
import {
  fetchSeriesDetailRaw,
  mergeLocalizedSeasonNames,
} from "./tmdb-tv-detail.helper";
import { createLocaleGenreLoader } from "./tmdb-genre-cache.helper";
import {
  getOriginalLanguageVerificationCode,
  normalizeLanguageCode,
  toTmdbLanguage,
} from "./tmdb-locale.helper";
import {
  englishSeasonWithFallback,
  mergeLocalizedSeasonDetail,
} from "./tmdb-season-translation.helper";
import {
  fetchDiscoverSeries,
  fetchSimilarSeriesForLanguage,
  type DiscoverSeriesInput,
} from "./tv-read.helper";
import {
  extractSupportedTranslations,
  fetchListOriginalVerificationItems,
  fetchLocalizedTmdbList,
  mergeLocalizedListPage,
  mergeLocalizedMediaItems,
  type ExtractedTmdbTranslations,
} from "./tmdb-translation.helper";
import {
  TMDBSeriesAggregateCreditsSchema,
  TMDBDiscoverSeriesListSchema,
  TMDBSeriesGenreListSchema,
  TMDBSeriesSeasonDetailSchema,
  TMDBSearchSeriesSchema,
} from "./dto/tv-response.dto";
import type {
  TMDBDiscoverSeries,
  TMDBSeriesDetail,
  TMDBSeriesGenre,
  TMDBSeriesSeasonDetail,
  TMDBSearchSeries,
} from "./dto/tv-response.dto";

export type {
  TMDBSeriesAggregateCredits,
  TMDBDiscoverSeries,
  TMDBDiscoverSeriesList,
  TMDBDiscoverSeriesSortBy,
  TMDBSeriesDetail,
  TMDBSeriesGenre,
  TMDBSeriesSeasonDetail,
  TMDBSearchSeries,
} from "./dto/tv-response.dto";

export type TMDBSeriesDetailWithTranslations = TMDBSeriesDetail & {
  translations: ExtractedTmdbTranslations;
};
export type LocalizedTmdbSearchSeries = TMDBSearchSeries & { translationFallback: boolean };
export type LocalizedTmdbDiscoverSeries = TMDBDiscoverSeries & { translationFallback: boolean };
export type LocalizedTmdbSeasonEpisode = TMDBSeriesSeasonDetail["episodes"][number] & {
  translationFallback: boolean;
};
export type LocalizedTmdbSeasonDetail = TMDBSeriesSeasonDetail & {
  translationFallback: boolean;
  episodes: LocalizedTmdbSeasonEpisode[];
};

const SERIES_GENRE_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

const loadSeriesGenres = createLocaleGenreLoader<TMDBSeriesGenre>({
  ttlMs: SERIES_GENRE_CACHE_TTL_MS,
  fetchGenres: async (language) => {
    const data = await fetchTMDB(
      `/genre/tv/list?language=${encodeURIComponent(language)}`,
    );
    return TMDBSeriesGenreListSchema.parse(data).genres;
  },
});

export const getSeriesGenres = (
  locale: Locale = DEFAULT_LOCALE,
): Promise<TMDBSeriesGenre[]> => loadSeriesGenres(locale);

const parseResults = <T>(data: unknown, schema: z.ZodType<T>): T[] => {
  const results = (data as { results?: unknown }).results ?? [];
  return z.array(schema).parse(results);
};

const fetchSeriesSearch = async (query: string, language: string): Promise<TMDBSearchSeries[]> => {
  const data = await fetchTMDB(
    `/search/tv?query=${encodeURIComponent(query)}&include_adult=false&language=${encodeURIComponent(language)}&page=1`,
  );
  return parseResults(data, TMDBSearchSeriesSchema);
};

// Typing in search sends the same few queries over and over; TMDB matches case-insensitively.
export const searchSeries = createCachedTmdbFetcher(
  async (
    query: string,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LocalizedTmdbSearchSeries[]> =>
    fetchLocalizedTmdbList({
      locale,
      titleField: "name",
      originalTitleField: "original_name",
      fetchList: (language) => fetchSeriesSearch(query, language),
    }),
  {
    keyFn: (query: string, locale: Locale = DEFAULT_LOCALE) =>
      `${locale}:${query.trim().toLowerCase()}`,
    ttlMs: 10 * 60 * 1000,
    maxEntries: 500,
  },
);

export const searchSeriesByTitleAndYear = async (
  title: string,
  year: number,
  locale: Locale = DEFAULT_LOCALE,
): Promise<TMDBSearchSeries[]> => {
  const params = new URLSearchParams({
    query: title,
    include_adult: "false",
    language: toTmdbLanguage(locale),
    page: "1",
  });
  // TV uses first_air_date_year, not year
  if (year > 0) params.set("first_air_date_year", String(year));

  const data = await fetchTMDB(`/search/tv?${params.toString()}`);
  return parseResults(data, TMDBSearchSeriesSchema);
};

type TrendingSeriesPage = {
  page: number;
  totalPages: number;
  totalResults: number;
  results: LocalizedTmdbDiscoverSeries[];
};

type RawTrendingSeriesPage = Omit<TrendingSeriesPage, "results"> & {
  results: TMDBDiscoverSeries[];
};

export const getTrendingSeries = async (
  timeWindow: "day" | "week" = "week",
  locale: Locale = DEFAULT_LOCALE,
): Promise<LocalizedTmdbDiscoverSeries[]> => {
  const trendingPage = await getTrendingSeriesPage(timeWindow, {}, locale);
  return trendingPage.results;
};

export const getTrendingSeriesPage = createCachedTmdbFetcher(
  async (
    timeWindow: "day" | "week" = "week",
    input: { page?: number; limit?: number } = {},
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<TrendingSeriesPage> => {
    const page = Math.max(1, Math.floor(input.page ?? 1));
    const limit = Math.max(1, Math.min(50, Math.floor(input.limit ?? 20)));

    const fetchPage = async (language: string): Promise<RawTrendingSeriesPage> => {
      const data = await fetchTMDB(
        `/trending/tv/${timeWindow}?language=${encodeURIComponent(language)}&page=${page}`,
      );
      const parsed = TMDBDiscoverSeriesListSchema.parse(data);
      return {
        page: parsed.page,
        totalPages: parsed.total_pages,
        totalResults: parsed.total_results,
        results: parsed.results,
      };
    };

    if (locale === DEFAULT_LOCALE) {
      const english = await fetchPage(toTmdbLanguage(DEFAULT_LOCALE));
      const results = english.results.slice(0, limit).map((item) => ({ ...item, translationFallback: false }));
      return { ...english, results };
    }

    const [localized, english] = await Promise.all([
      fetchPage(toTmdbLanguage(locale)),
      fetchPage(toTmdbLanguage(DEFAULT_LOCALE)),
    ]);
    return mergeLocalizedListPage({
      locale,
      titleField: "name",
      originalTitleField: "original_name",
      localized,
      localizedResults: localized.results.slice(0, limit),
      englishResults: english.results.slice(0, limit),
      fetchOriginalList: async (language) =>
        (await fetchPage(language)).results.slice(0, limit),
    });
  },
  {
    keyFn: (
      timeWindow: "day" | "week" = "week",
      input: { page?: number; limit?: number } = {},
      locale: Locale = DEFAULT_LOCALE,
    ) => `${locale}:${timeWindow}:${input.page ?? 1}:${input.limit ?? 20}`,
  },
);

type DiscoverSeriesResult = {
  page: number;
  totalPages: number;
  totalResults: number;
  results: LocalizedTmdbDiscoverSeries[];
};

export const discoverSeries = createCachedTmdbFetcher(
  async (
    input: DiscoverSeriesInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<DiscoverSeriesResult> => {
    if (locale === DEFAULT_LOCALE) {
      const english = await fetchDiscoverSeries(input, toTmdbLanguage(DEFAULT_LOCALE));
      return {
        ...english,
        results: english.results.map((item) => ({ ...item, translationFallback: false })),
      };
    }

    const [localized, english] = await Promise.all([
      fetchDiscoverSeries(input, toTmdbLanguage(locale)),
      fetchDiscoverSeries(input, toTmdbLanguage(DEFAULT_LOCALE)),
    ]);
    return mergeLocalizedListPage({
      locale,
      titleField: "name",
      originalTitleField: "original_name",
      localized,
      localizedResults: localized.results,
      englishResults: english.results,
      fetchOriginalList: async (language) =>
        (await fetchDiscoverSeries(input, language)).results,
    });
  },
  {
    keyFn: (input: DiscoverSeriesInput, locale: Locale = DEFAULT_LOCALE) =>
      `${locale}:${JSON.stringify({
        page: input.page ?? null,
        limit: input.limit ?? null,
        genreId: input.genreId ?? null,
        languageCode: input.languageCode ?? null,
        firstAirDateGte: input.firstAirDateGte ?? null,
        firstAirDateLte: input.firstAirDateLte ?? null,
        minVoteCount: input.minVoteCount ?? null,
        sortBy: input.sortBy ?? null,
      })}`,
    ttlMs: 10 * 60 * 1000,
    maxEntries: 300,
  },
);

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
        translations: extractSupportedTranslations(english.translations),
      };
    }

    const [english, localized] = await Promise.all([
      fetchSeriesDetailRaw(tmdbId, toTmdbLanguage(DEFAULT_LOCALE), true),
      fetchSeriesDetailRaw(tmdbId, toTmdbLanguage(locale), false).catch(() => null),
    ]);
    return {
      ...english.detail,
      seasons: localized
        ? mergeLocalizedSeasonNames(english.detail.seasons, localized.detail.seasons)
        : english.detail.seasons,
      translations: extractSupportedTranslations(english.translations),
    };
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);

const fetchSeasonDetail = async (
  tmdbId: number,
  seasonNumber: number,
  language: string,
): Promise<TMDBSeriesSeasonDetail> => {
  const data = await fetchTMDB(
    `/tv/${tmdbId}/season/${seasonNumber}?language=${encodeURIComponent(language)}`,
  );
  return TMDBSeriesSeasonDetailSchema.parse(data);
};

export const getSeriesSeasonDetails = createCachedTmdbFetcher(
  async (
    tmdbId: number,
    seasonNumber: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LocalizedTmdbSeasonDetail> => {
    if (locale === DEFAULT_LOCALE) {
      return englishSeasonWithFallback(
        await fetchSeasonDetail(tmdbId, seasonNumber, toTmdbLanguage(DEFAULT_LOCALE)),
        false,
      );
    }

    const [localized, english, seriesDetail] = await Promise.all([
      fetchSeasonDetail(tmdbId, seasonNumber, toTmdbLanguage(locale)),
      fetchSeasonDetail(tmdbId, seasonNumber, toTmdbLanguage(DEFAULT_LOCALE)),
      getSeriesDetails(tmdbId, DEFAULT_LOCALE).catch(() => null),
    ]);
    const originalLanguage = normalizeLanguageCode(seriesDetail?.original_language);
    if (!originalLanguage) {
      // Without series original_language the tr response cannot be verified as real Turkish.
      return englishSeasonWithFallback(english, true);
    }
    const originalVerificationCode = getOriginalLanguageVerificationCode(originalLanguage, locale);
    const original = originalVerificationCode
      ? await fetchSeasonDetail(tmdbId, seasonNumber, originalVerificationCode).catch(() => null)
      : null;
    if (originalVerificationCode && !original) return englishSeasonWithFallback(english, true);

    return mergeLocalizedSeasonDetail({
      localized,
      english,
      original,
      originalLanguage,
      locale,
    });
  },
  {
    keyFn: (tmdbId: number, seasonNumber: number, locale: Locale = DEFAULT_LOCALE) =>
      `${tmdbId}:${seasonNumber}:${locale}`,
  },
);

export const getSeriesAggregateCredits = createCachedTmdbFetcher(
  async (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => {
    const data = await fetchTMDB(
      `/tv/${tmdbId}/aggregate_credits?language=${encodeURIComponent(toTmdbLanguage(locale))}`,
    );
    return TMDBSeriesAggregateCreditsSchema.parse(data);
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);

const fetchOnAirSeries = async (language: string): Promise<TMDBSearchSeries[]> => {
  const data = await fetchTMDB(
    `/tv/on_the_air?language=${encodeURIComponent(language)}&page=1`,
  );
  return parseResults(data, TMDBSearchSeriesSchema);
};

// Public, unauthenticated, no-param endpoint rendered on the homepage -
// cached so every visitor doesn't trigger its own live TMDB round trip.
export const getOnAirSeries = createCachedTmdbFetcher(
  async (locale: Locale = DEFAULT_LOCALE): Promise<LocalizedTmdbSearchSeries[]> =>
    fetchLocalizedTmdbList({
      locale,
      titleField: "name",
      originalTitleField: "original_name",
      fetchList: fetchOnAirSeries,
    }),
  { keyFn: (locale: Locale = DEFAULT_LOCALE) => `on_the_air:${locale}` },
);

export const getSimilarSeries = createCachedTmdbFetcher(
  async (
    tmdbId: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LocalizedTmdbDiscoverSeries[]> => {
    if (locale === DEFAULT_LOCALE) {
      const english = await fetchSimilarSeriesForLanguage(
        tmdbId,
        toTmdbLanguage(DEFAULT_LOCALE),
      );
      return english.map((item) => ({ ...item, translationFallback: false }));
    }

    const [localized, english] = await Promise.all([
      fetchSimilarSeriesForLanguage(tmdbId, toTmdbLanguage(locale)),
      fetchSimilarSeriesForLanguage(tmdbId, toTmdbLanguage(DEFAULT_LOCALE)),
    ]);
    const originalItemsByLanguage = await fetchListOriginalVerificationItems({
      localizedItems: localized,
      englishItems: english,
      locale,
      titleField: "name",
      originalTitleField: "original_name",
      fetchList: (language) => fetchSimilarSeriesForLanguage(tmdbId, language),
    });
    return mergeLocalizedMediaItems(localized, english, {
      locale,
      titleField: "name",
      originalTitleField: "original_name",
      originalItemsByLanguage,
    });
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);
