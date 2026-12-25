import { fetchTMDB } from "./base-client";
import { createCachedTmdbFetcher } from "./tmdb-cache.helper";
import { TMDBSeriesDetailSchema, type TMDBSeriesDetail } from "./dto/tv-response.dto";
import { TMDBDiscoverSeriesListSchema } from "./dto/tv-response.dto";
import type { TMDBDiscoverSeries, TMDBDiscoverSeriesSortBy } from "./dto/tv-response.dto";

export type DiscoverSeriesInput = {
  page?: number;
  limit?: number;
  genreId?: number;
  languageCode?: string;
  firstAirDateGte?: string;
  firstAirDateLte?: string;
  minVoteCount?: number;
  sortBy?: TMDBDiscoverSeriesSortBy;
};

export type DiscoverSeriesPage = {
  page: number;
  totalPages: number;
  totalResults: number;
  results: TMDBDiscoverSeries[];
};

export const fetchDiscoverSeries = async (
  input: DiscoverSeriesInput,
  language: string,
): Promise<DiscoverSeriesPage> => {
  const page = Math.max(1, Math.floor(input.page ?? 1));
  const limit = Math.max(1, Math.min(50, Math.floor(input.limit ?? 20)));
  const minVoteCount = Math.max(0, Math.floor(input.minVoteCount ?? 15));
  const sortBy = input.sortBy ?? "popularity.desc";

  const searchParams = new URLSearchParams({
    include_adult: "false",
    language,
    page: String(page),
    sort_by: sortBy,
    "vote_count.gte": String(minVoteCount),
  });
  if (input.genreId && Number.isFinite(input.genreId)) {
    searchParams.set("with_genres", String(Math.floor(input.genreId)));
  }
  if (input.languageCode && /^[a-z]{2,3}$/i.test(input.languageCode)) {
    searchParams.set("with_original_language", input.languageCode.toLowerCase());
  }
  if (input.firstAirDateGte && /^\d{4}-\d{2}-\d{2}$/.test(input.firstAirDateGte)) {
    searchParams.set("first_air_date.gte", input.firstAirDateGte);
  }
  if (input.firstAirDateLte && /^\d{4}-\d{2}-\d{2}$/.test(input.firstAirDateLte)) {
    searchParams.set("first_air_date.lte", input.firstAirDateLte);
  }

  const data = await fetchTMDB(`/discover/tv?${searchParams.toString()}`);
  const parsed = TMDBDiscoverSeriesListSchema.parse(data);
  return {
    page: parsed.page,
    totalPages: parsed.total_pages,
    totalResults: parsed.total_results,
    results: parsed.results.slice(0, limit),
  };
};

export const fetchSimilarSeriesForLanguage = async (
  tmdbId: number,
  language: string,
): Promise<TMDBDiscoverSeries[]> => {
  try {
    const data = await fetchTMDB(
      `/tv/${tmdbId}/recommendations?language=${encodeURIComponent(language)}&page=1`,
    );
    const parsed = TMDBDiscoverSeriesListSchema.parse(data);
    if (parsed.results.length > 0) {
      return parsed.results;
    }
  } catch {
    // Fail silently to try similar fallback
  }

  try {
    const data = await fetchTMDB(
      `/tv/${tmdbId}/similar?language=${encodeURIComponent(language)}&page=1`,
    );
    const parsed = TMDBDiscoverSeriesListSchema.parse(data);
    return parsed.results;
  } catch {
    return [];
  }
};

// Original-language detail for verifying localized translation-block fields;
// cached separately from the canonical English detail fetcher.
export const getSeriesDetailsForLanguage = createCachedTmdbFetcher(
  async (tmdbId: number, language: string): Promise<TMDBSeriesDetail> => {
    const data = await fetchTMDB(
      `/tv/${tmdbId}?language=${encodeURIComponent(language)}`,
    );
    const { translations: _translations, ...detail } = TMDBSeriesDetailSchema.parse(data);
    return detail;
  },
  {
    keyFn: (tmdbId: number, language: string) => `${tmdbId}:language:${language}`,
  },
);
