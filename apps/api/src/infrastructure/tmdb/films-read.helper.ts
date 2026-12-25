import { fetchTMDB } from "./base-client";
import { createCachedTmdbFetcher } from "./tmdb-cache.helper";
import { TMDBFilmDetailSchema, type TMDBFilmDetail } from "./dto/films-response.dto";
import { TMDBDiscoverFilmsSchema } from "./dto/films-response.dto";
import type { TMDBDiscoverFilm, TMDBDiscoverSortBy } from "./dto/films-response.dto";

export type DiscoverFilmsInput = {
  page?: number;
  limit?: number;
  genreId?: number;
  languageCode?: string;
  releaseDateGte?: string;
  releaseDateLte?: string;
  minVoteCount?: number;
  sortBy?: TMDBDiscoverSortBy;
};

export type DiscoverFilmsPage = {
  page: number;
  totalPages: number;
  totalResults: number;
  results: TMDBDiscoverFilm[];
};

export const fetchDiscoverFilms = async (
  input: DiscoverFilmsInput,
  language: string,
): Promise<DiscoverFilmsPage> => {
  const page = Math.max(1, Math.floor(input.page ?? 1));
  const limit = Math.max(1, Math.min(50, Math.floor(input.limit ?? 20)));
  const minVoteCount = Math.max(0, Math.floor(input.minVoteCount ?? 15));
  const sortBy = input.sortBy ?? "primary_release_date.desc";

  const searchParams = new URLSearchParams({
    include_adult: "false",
    include_video: "false",
    language,
    page: String(page),
    sort_by: sortBy,
    "vote_count.gte": String(minVoteCount),
    "with_runtime.gte": "40",
  });

  if (input.genreId && Number.isFinite(input.genreId)) {
    searchParams.set("with_genres", String(Math.floor(input.genreId)));
  }
  if (input.languageCode && /^[a-z]{2,3}$/i.test(input.languageCode)) {
    searchParams.set("with_original_language", input.languageCode.toLowerCase());
  }
  if (
    input.releaseDateGte &&
    /^\d{4}-\d{2}-\d{2}$/.test(input.releaseDateGte)
  ) {
    searchParams.set("primary_release_date.gte", input.releaseDateGte);
  }
  if (
    input.releaseDateLte &&
    /^\d{4}-\d{2}-\d{2}$/.test(input.releaseDateLte)
  ) {
    searchParams.set("primary_release_date.lte", input.releaseDateLte);
  }

  const data = await fetchTMDB(`/discover/movie?${searchParams.toString()}`);
  const parsed = TMDBDiscoverFilmsSchema.parse(data);
  return {
    page: parsed.page,
    totalPages: parsed.total_pages,
    totalResults: parsed.total_results,
    results: parsed.results.slice(0, limit),
  };
};

export const fetchSimilarFilmsForLanguage = async (
  tmdbId: number,
  language: string,
): Promise<TMDBDiscoverFilm[]> => {
  try {
    const data = await fetchTMDB(
      `/movie/${tmdbId}/recommendations?language=${encodeURIComponent(language)}&page=1`,
    );
    const parsed = TMDBDiscoverFilmsSchema.parse(data);
    if (parsed.results.length > 0) {
      return parsed.results;
    }
  } catch {
    // Fail silently to try similar fallback
  }

  try {
    const data = await fetchTMDB(
      `/movie/${tmdbId}/similar?language=${encodeURIComponent(language)}&page=1`,
    );
    const parsed = TMDBDiscoverFilmsSchema.parse(data);
    return parsed.results;
  } catch {
    return [];
  }
};

// Original-language detail for verifying localized translation-block fields;
// cached separately from the canonical English detail fetcher.
export const getFilmDetailsForLanguage = createCachedTmdbFetcher(
  async (tmdbId: number, language: string): Promise<TMDBFilmDetail> => {
    const data = await fetchTMDB(
      `/movie/${tmdbId}?language=${encodeURIComponent(language)}`,
    );
    const { translations: _translations, ...detail } = TMDBFilmDetailSchema.parse(data);
    return detail;
  },
  {
    keyFn: (tmdbId: number, language: string) => `${tmdbId}:language:${language}`,
  },
);
