import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { getFilmDetails as tmdbGetDetails } from "../../../../infrastructure/tmdb/films";
import { createCachedTmdbFetcher } from "../../../../infrastructure/tmdb/tmdb-cache.helper";
import { normalizeVoteAverage } from "../../../media/helpers/media-vote-average.helper";

type TmdbSignal = {
  languageCode: string | null;
  tmdbRatingOutOfTen: number | null;
  tmdbVoteCount: number | null;
};

const getTmdbSignalByTmdbId = createCachedTmdbFetcher(
  async (tmdbId: number, locale: Locale = DEFAULT_LOCALE): Promise<TmdbSignal> => {
    const detail = await tmdbGetDetails(tmdbId, locale).catch(() => null);

    const languageCode =
      detail && detail.original_language.trim().length > 0
        ? detail.original_language.toLowerCase()
        : null;
    const tmdbRatingOutOfTen = normalizeVoteAverage(detail?.vote_average);
    const tmdbVoteCount = detail ? detail.vote_count : null;

    return {
      languageCode,
      tmdbRatingOutOfTen,
      tmdbVoteCount,
    };
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);

export const getTmdbSignalsByTmdbIds = async (
  tmdbIds: number[],
  locale: Locale = DEFAULT_LOCALE,
): Promise<Map<number, TmdbSignal>> => {
  const uniqueTmdbIds = [...new Set(tmdbIds)];
  if (uniqueTmdbIds.length === 0) {
    return new Map();
  }

  const resolved = await Promise.all(
    uniqueTmdbIds.map(async (tmdbId) => {
      const signal = await getTmdbSignalByTmdbId(tmdbId, locale);
      return [tmdbId, signal] as const;
    }),
  );

  return new Map(resolved);
};
