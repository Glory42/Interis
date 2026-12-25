import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { z } from "zod";
import { fetchTMDB } from "./base-client";
import { createCachedTmdbFetcher } from "./tmdb-cache.helper";
import { createLocaleGenreLoader } from "./tmdb-genre-cache.helper";
import { toTmdbLanguage } from "./tmdb-locale.helper";
import {
  fetchDiscoverFilms,
  fetchSimilarFilmsForLanguage,
  type DiscoverFilmsInput,
} from "./films-read.helper";
import {
  extractSupportedTranslations,
  fetchListOriginalVerificationItems,
  fetchLocalizedTmdbList,
  mergeLocalizedMediaItems,
  type ExtractedTmdbTranslations,
} from "./tmdb-translation.helper";
import {
  TMDBDiscoverFilmsSchema,
  TMDBFilmCreditsSchema,
  TMDBFilmDetailSchema,
  TMDBFilmGenreListSchema,
  TMDBSearchFilmSchema,
} from "./dto/films-response.dto";
import type {
  TMDBDiscoverFilm,
  TMDBFilmDetail,
  TMDBFilmGenre,
  TMDBSearchFilm,
} from "./dto/films-response.dto";

export type {
  TMDBDiscoverFilm,
  TMDBDiscoverFilms,
  TMDBDiscoverSortBy,
  TMDBFilmCredits,
  TMDBFilmDetail,
  TMDBFilmGenre,
  TMDBSearchFilm,
} from "./dto/films-response.dto";

export type TMDBFilmDetailWithTranslations = TMDBFilmDetail & {
  translations: ExtractedTmdbTranslations;
};
export type LocalizedTmdbSearchFilm = TMDBSearchFilm & { translationFallback: boolean };
export type LocalizedTmdbDiscoverFilm = TMDBDiscoverFilm & { translationFallback: boolean };

const FILM_GENRE_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

const loadFilmGenres = createLocaleGenreLoader<TMDBFilmGenre>({
  ttlMs: FILM_GENRE_CACHE_TTL_MS,
  fetchGenres: async (language) => {
    const data = await fetchTMDB(
      `/genre/movie/list?language=${encodeURIComponent(language)}`,
    );
    return TMDBFilmGenreListSchema.parse(data).genres;
  },
});

export const getFilmGenres = (
  locale: Locale = DEFAULT_LOCALE,
): Promise<TMDBFilmGenre[]> => loadFilmGenres(locale);

const parseResults = <T>(data: unknown, schema: z.ZodType<T>): T[] => {
  const results = (data as { results?: unknown }).results ?? [];
  return z.array(schema).parse(results);
};

const fetchFilmSearch = async (query: string, language: string): Promise<TMDBSearchFilm[]> => {
  const data = await fetchTMDB(
    `/search/movie?query=${encodeURIComponent(query)}&include_adult=false&language=${encodeURIComponent(language)}&page=1`,
  );
  return parseResults(data, TMDBSearchFilmSchema);
};

// Typing in search sends the same few queries over and over; TMDB matches case-insensitively.
export const searchFilms = createCachedTmdbFetcher(
  async (
    query: string,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LocalizedTmdbSearchFilm[]> =>
    fetchLocalizedTmdbList({
      locale,
      titleField: "title",
      originalTitleField: "original_title",
      fetchList: (language) => fetchFilmSearch(query, language),
    }),
  {
    keyFn: (query: string, locale: Locale = DEFAULT_LOCALE) =>
      `${locale}:${query.trim().toLowerCase()}`,
    ttlMs: 10 * 60 * 1000,
    maxEntries: 500,
  },
);

export const searchFilmByTitleAndYear = async (
  title: string,
  year: number,
  locale: Locale = DEFAULT_LOCALE,
): Promise<TMDBSearchFilm[]> => {
  const params = new URLSearchParams({
    query: title,
    include_adult: "false",
    language: toTmdbLanguage(locale),
    page: "1",
  });
  if (year > 0) params.set("year", String(year));

  const data = await fetchTMDB(`/search/movie?${params.toString()}`);
  return parseResults(data, TMDBSearchFilmSchema);
};

const fetchNowPlayingFilms = async (language: string): Promise<TMDBSearchFilm[]> => {
  const data = await fetchTMDB(
    `/movie/now_playing?language=${encodeURIComponent(language)}&page=1&region=US`,
  );
  return parseResults(data, TMDBSearchFilmSchema);
};

// Public, unauthenticated, no-param endpoint rendered on the homepage -
// cached so every visitor doesn't trigger its own live TMDB round trip.
export const getNowPlayingFilms = createCachedTmdbFetcher(
  async (locale: Locale = DEFAULT_LOCALE): Promise<LocalizedTmdbSearchFilm[]> =>
    fetchLocalizedTmdbList({
      locale,
      titleField: "title",
      originalTitleField: "original_title",
      fetchList: fetchNowPlayingFilms,
    }),
  { keyFn: (locale: Locale = DEFAULT_LOCALE) => `now_playing:${locale}` },
);

type TrendingFilmsPage = {
  page: number;
  totalPages: number;
  totalResults: number;
  results: LocalizedTmdbDiscoverFilm[];
};

type RawTrendingFilmsPage = Omit<TrendingFilmsPage, "results"> & {
  results: TMDBDiscoverFilm[];
};

export const getTrendingFilms = async (
  timeWindow: "day" | "week" = "week",
  locale: Locale = DEFAULT_LOCALE,
): Promise<LocalizedTmdbDiscoverFilm[]> => {
  const trendingPage = await getTrendingFilmsPage(timeWindow, {}, locale);
  return trendingPage.results;
};

export const getTrendingFilmsPage = createCachedTmdbFetcher(
  async (
    timeWindow: "day" | "week" = "week",
    input: { page?: number; limit?: number } = {},
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<TrendingFilmsPage> => {
    const page = Math.max(1, Math.floor(input.page ?? 1));
    const limit = Math.max(1, Math.min(50, Math.floor(input.limit ?? 20)));

    const fetchPage = async (language: string): Promise<RawTrendingFilmsPage> => {
      const data = await fetchTMDB(
        `/trending/movie/${timeWindow}?language=${encodeURIComponent(language)}&page=${page}`,
      );
      const parsed = TMDBDiscoverFilmsSchema.parse(data);
      return {
        page: parsed.page,
        totalPages: parsed.total_pages,
        totalResults: parsed.total_results,
        results: parsed.results,
      };
    };

    if (locale === DEFAULT_LOCALE) {
      const english = await fetchPage(toTmdbLanguage(DEFAULT_LOCALE));
      return {
        ...english,
        results: english.results.slice(0, limit).map((item) => ({
          ...item,
          translationFallback: false,
        })),
      };
    }

    const [localized, english] = await Promise.all([
      fetchPage(toTmdbLanguage(locale)),
      fetchPage(toTmdbLanguage(DEFAULT_LOCALE)),
    ]);
    const localizedResults = localized.results.slice(0, limit);
    const englishResults = english.results.slice(0, limit);
    const originalItemsByLanguage = await fetchListOriginalVerificationItems({
      localizedItems: localizedResults,
      englishItems: englishResults,
      locale,
      titleField: "title",
      originalTitleField: "original_title",
      fetchList: async (language) => (await fetchPage(language)).results.slice(0, limit),
    });
    return {
      page: localized.page,
      totalPages: localized.totalPages,
      totalResults: localized.totalResults,
      results: mergeLocalizedMediaItems(localizedResults, englishResults, {
        locale,
        titleField: "title",
        originalTitleField: "original_title",
        originalItemsByLanguage,
      }),
    };
  },
  {
    keyFn: (
      timeWindow: "day" | "week" = "week",
      input: { page?: number; limit?: number } = {},
      locale: Locale = DEFAULT_LOCALE,
    ) => `${locale}:${timeWindow}:${input.page ?? 1}:${input.limit ?? 20}`,
  },
);

type DiscoverFilmsResult = {
  page: number;
  totalPages: number;
  totalResults: number;
  results: LocalizedTmdbDiscoverFilm[];
};

export const discoverFilms = createCachedTmdbFetcher(
  async (
    input: DiscoverFilmsInput,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<DiscoverFilmsResult> => {
    if (locale === DEFAULT_LOCALE) {
      const english = await fetchDiscoverFilms(input, toTmdbLanguage(DEFAULT_LOCALE));
      return {
        ...english,
        results: english.results.map((item) => ({ ...item, translationFallback: false })),
      };
    }

    const [localized, english] = await Promise.all([
      fetchDiscoverFilms(input, toTmdbLanguage(locale)),
      fetchDiscoverFilms(input, toTmdbLanguage(DEFAULT_LOCALE)),
    ]);
    const originalItemsByLanguage = await fetchListOriginalVerificationItems({
      localizedItems: localized.results,
      englishItems: english.results,
      locale,
      titleField: "title",
      originalTitleField: "original_title",
      fetchList: async (language) => (await fetchDiscoverFilms(input, language)).results,
    });
    return {
      page: localized.page,
      totalPages: localized.totalPages,
      totalResults: localized.totalResults,
      results: mergeLocalizedMediaItems(localized.results, english.results, {
        locale,
        titleField: "title",
        originalTitleField: "original_title",
        originalItemsByLanguage,
      }),
    };
  },
  {
    keyFn: (input: DiscoverFilmsInput, locale: Locale = DEFAULT_LOCALE) =>
      `${locale}:${JSON.stringify({
        page: input.page ?? null,
        limit: input.limit ?? null,
        genreId: input.genreId ?? null,
        languageCode: input.languageCode ?? null,
        releaseDateGte: input.releaseDateGte ?? null,
        releaseDateLte: input.releaseDateLte ?? null,
        minVoteCount: input.minVoteCount ?? null,
        sortBy: input.sortBy ?? null,
      })}`,
    ttlMs: 10 * 60 * 1000,
    maxEntries: 300,
  },
);

export const getFilmDetails = createCachedTmdbFetcher(
  async (
    tmdbId: number,
    _locale: Locale = DEFAULT_LOCALE,
  ): Promise<TMDBFilmDetailWithTranslations> => {
    const data = await fetchTMDB(
      `/movie/${tmdbId}?language=en-US&append_to_response=translations`,
    );
    const parsed = TMDBFilmDetailSchema.parse(data);
    const translations = extractSupportedTranslations(parsed.translations);
    const { translations: _rawTranslations, ...detail } = parsed;
    return { ...detail, translations };
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);

export const getFilmCredits = createCachedTmdbFetcher(
  async (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => {
    const data = await fetchTMDB(
      `/movie/${tmdbId}/credits?language=${encodeURIComponent(toTmdbLanguage(locale))}`,
    );
    return TMDBFilmCreditsSchema.parse(data);
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);

export const getFilmDirector = createCachedTmdbFetcher(
  async (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => {
    const credits = await getFilmCredits(tmdbId, locale);
    return credits.crew.find((member) => member.job === "Director")?.name ?? null;
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);

export const getSimilarFilms = createCachedTmdbFetcher(
  async (
    tmdbId: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LocalizedTmdbDiscoverFilm[]> => {
    if (locale === DEFAULT_LOCALE) {
      const english = await fetchSimilarFilmsForLanguage(
        tmdbId,
        toTmdbLanguage(DEFAULT_LOCALE),
      );
      return english.map((item) => ({ ...item, translationFallback: false }));
    }

    const [localized, english] = await Promise.all([
      fetchSimilarFilmsForLanguage(tmdbId, toTmdbLanguage(locale)),
      fetchSimilarFilmsForLanguage(tmdbId, toTmdbLanguage(DEFAULT_LOCALE)),
    ]);
    const originalItemsByLanguage = await fetchListOriginalVerificationItems({
      localizedItems: localized,
      englishItems: english,
      locale,
      titleField: "title",
      originalTitleField: "original_title",
      fetchList: (language) => fetchSimilarFilmsForLanguage(tmdbId, language),
    });
    return mergeLocalizedMediaItems(localized, english, {
      locale,
      titleField: "title",
      originalTitleField: "original_title",
      originalItemsByLanguage,
    });
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);
