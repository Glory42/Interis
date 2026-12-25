import {
  getSeriesAggregateCredits,
  getSeriesDetails,
  getSimilarSeries,
  type TMDBSeriesDetail,
} from "../../../infrastructure/tmdb/tv";
import { getSeriesDetailsForLanguage } from "../../../infrastructure/tmdb/tv-read.helper";

// Mirrors movies-detail-tmdb-client.ts's seam for SerialsDetailService.gather().
export type TvDetailTmdbClient = {
  getDetails: typeof getSeriesDetails;
  getAggregateCredits: typeof getSeriesAggregateCredits;
  getSimilar: typeof getSimilarSeries;
  getOriginalLanguageDetails?: (tmdbId: number, language: string) => Promise<TMDBSeriesDetail>;
};

export const defaultTvDetailTmdbClient: TvDetailTmdbClient = {
  getDetails: getSeriesDetails,
  getAggregateCredits: getSeriesAggregateCredits,
  getSimilar: getSimilarSeries,
  getOriginalLanguageDetails: getSeriesDetailsForLanguage,
};
