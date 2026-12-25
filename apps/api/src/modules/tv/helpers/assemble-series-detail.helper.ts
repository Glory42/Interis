import { buildMediaRatingBreakdown } from "../../media/helpers/media-rating-breakdown.helper";
import {
  sortReviewsByEngagement,
  type ReviewEngagementIndex,
} from "../../media/helpers/review-engagement.helper";
import {
  normalizeSeriesGenres,
  normalizeTmdbSeriesDetail,
  toNormalizedSeasonItems,
  toTmdbRatingOutOfTen,
} from "./tv-normalization.helper";
import { resolveSeriesReviewItems } from "./tv-review-context.helper";
import type { getSimilarSeries, TMDBSeriesDetail } from "../../../infrastructure/tmdb/tv";
import type { PersonLinkItem } from "../../people/types/people.types";
import type { TvCacheService } from "../services/tv-cache.service";
import type { TvReviewsRepository } from "../repositories/tv-reviews.repository";
import type { TvSeasonInteractionsRepository } from "../repositories/tv-season-interactions.repository";
import { countWatchedEpisodesBySeason, type calculateViewerTracking } from "./tv-tracking.helper";
import type { SeriesDetailReviewSort } from "../dto/tv.dto";
import type {
  SeriesDetailResponse,
  SeriesDetailReviewItem,
  SeriesReviewsPageResponse,
} from "../types/tv.types";
import type { WatchLogRow } from "../../media/types/watch-log.types";
import type { DetailLocalizedText } from "../../media/helpers/media-detail-translation.helper";
import type { SeriesGenre } from "../types/tv.types";

// The pure half of SerialsDetailService.getDetail. gather() has resolved
// every await - TMDB reads, the three person-link groups, review
// engagement, the season/episode review items (which need a TMDB
// season-detail fetch for episode names), viewer season interactions, and
// the viewer-tracking calculation - so the response shaping is a plain
// synchronous transform that fixtures can drive, including the TMDB-present
// branches (season list, rating, network/status/runtime fallbacks) the
// integration path can't reach.

type SeriesRow = NonNullable<Awaited<ReturnType<typeof TvCacheService.findForRead>>>;
type TmdbSeriesDetail = TMDBSeriesDetail;
type TmdbSimilarSeries = Awaited<ReturnType<typeof getSimilarSeries>>;
type SeriesReviewRow = Awaited<
  ReturnType<typeof TvReviewsRepository.getReviewRowsBySeriesId>
>["rows"][number];
type ViewerSeasonInteraction = Awaited<
  ReturnType<typeof TvSeasonInteractionsRepository.getViewerSeasonInteractions>
>[number];
// The viewer's newest log; their rating is resolved separately (Your Rating).
type ViewerDiaryRow = Pick<WatchLogRow, "id" | "watchedDate" | "rewatch">;
type ViewerReviewRow = Awaited<
  ReturnType<typeof TvReviewsRepository.getViewerReviewRows>
>[number];
type ViewerTracking = Awaited<ReturnType<typeof calculateViewerTracking>>;

export type SeriesDetailInputs = {
  cachedSeries: SeriesRow;
  localizedText?: DetailLocalizedText;
  localizedGenres?: SeriesGenre[];
  tmdbDetail: TmdbSeriesDetail | null;
  creators: PersonLinkItem[];
  cast: PersonLinkItem[];
  crew: PersonLinkItem[];
  logsCount: number;
  reviewRows: SeriesReviewRow[];
  engagement: ReviewEngagementIndex;
  // Pre-resolved by gather() - building these needs a TMDB season fetch.
  seasonEpisodeReviews: SeriesDetailReviewItem[];
  communityRatings: { rating: number; count: number }[];
  tmdbSimilar: TmdbSimilarSeries;
  userSeasonInteractions: ViewerSeasonInteraction[];
  viewerDiary: ViewerDiaryRow | null;
  viewerRating: number | null;
  viewerReview: ViewerReviewRow | null;
  viewerTracking: ViewerTracking | null;
  viewerUserId: string | null;
  reviewsSort: SeriesDetailReviewSort;
  reviewsPage: number;
  reviewsLimit: number;
  reviewsTotalCount: number;
};

export type AssembleSeriesReviewsPageInputs = {
  reviewRows: SeriesReviewRow[];
  engagement: ReviewEngagementIndex;
  sort: SeriesDetailReviewSort;
  page: number;
  limit: number;
  totalCount: number;
};

// Series-level reviews only - season/episode reviews stay fully embedded.
export const assembleSeriesReviewsPage = (
  inputs: AssembleSeriesReviewsPageInputs,
): SeriesReviewsPageResponse => {
  const items = sortReviewsByEngagement(
    resolveSeriesReviewItems(
      inputs.reviewRows,
      inputs.engagement.likeCountByReviewId,
      inputs.engagement.viewerLikedReviewIds,
    ),
    inputs.sort,
  );

  return {
    items,
    sort: inputs.sort,
    page: inputs.page,
    limit: inputs.limit,
    totalCount: inputs.totalCount,
    hasMore: inputs.page * inputs.limit < inputs.totalCount,
  };
};

export const assembleSeriesDetail = (inputs: SeriesDetailInputs): SeriesDetailResponse => {
  const { cachedSeries, tmdbDetail } = inputs;
  const localizedText = inputs.localizedText ?? {
    title: cachedSeries.title,
    overview: cachedSeries.overview,
    tagline: cachedSeries.tagline,
    translationFallback: false,
  };

  const normalizedTmdbDetail = tmdbDetail ? normalizeTmdbSeriesDetail(tmdbDetail) : null;
  const tmdbRatingOutOfTen = tmdbDetail
    ? toTmdbRatingOutOfTen({
        voteAverage: tmdbDetail.vote_average,
        voteCount: tmdbDetail.vote_count,
      })
    : null;

  const seriesReviews = resolveSeriesReviewItems(
    inputs.reviewRows,
    inputs.engagement.likeCountByReviewId,
    inputs.engagement.viewerLikedReviewIds,
  );

  const reviewsWithEngagement: SeriesDetailReviewItem[] = [
    ...seriesReviews,
    ...inputs.seasonEpisodeReviews,
  ];
  const sortedReviews = sortReviewsByEngagement(reviewsWithEngagement, inputs.reviewsSort);
  const ratingBreakdown = buildMediaRatingBreakdown(inputs.communityRatings);

  const resolvedCreatorName =
    inputs.creators[0]?.name ??
    cachedSeries.creator ??
    normalizedTmdbDetail?.creator ??
    null;

  const userSeasonInteractionsMap = new Map<number, ViewerSeasonInteraction>(
    inputs.userSeasonInteractions.map((interaction) => [interaction.seasonNumber, interaction]),
  );

  const watchedCountBySeason = countWatchedEpisodesBySeason(
    inputs.viewerTracking ?? { watchedEpisodes: [], watchedSpecialEpisodesCount: 0 },
  );

  const mappedSeasons = (tmdbDetail ? toNormalizedSeasonItems(tmdbDetail) : []).map((season) => {
    const interaction = userSeasonInteractionsMap.get(season.seasonNumber);
    return {
      ...season,
      viewerInteraction: inputs.viewerUserId
        ? {
            watched: interaction?.watched ?? false,
            liked: interaction?.liked ?? false,
            rating: interaction?.rating ?? null,
            hasReview: interaction?.hasReview ?? false,
            watchedEpisodeCount: watchedCountBySeason.get(season.seasonNumber) ?? 0,
          }
        : null,
    };
  });

  const similar = (inputs.tmdbSimilar ?? []).slice(0, 12).map((sim) => {
    const firstAirYear = sim.first_air_date
      ? Number.parseInt(sim.first_air_date.slice(0, 4), 10)
      : null;

    return {
      tmdbId: sim.id,
      title: sim.name,
      posterPath: sim.poster_path,
      firstAirYear: Number.isNaN(firstAirYear) ? null : firstAirYear,
      translationFallback: Boolean(sim.translationFallback),
    };
  });

  return {
    series: {
      id: cachedSeries.id,
      tmdbId: cachedSeries.tmdbId,
      title: localizedText.title,
      originalTitle: cachedSeries.originalTitle,
      posterPath: cachedSeries.posterPath,
      backdropPath: cachedSeries.backdropPath,
      firstAirDate: cachedSeries.firstAirDate,
      firstAirYear: cachedSeries.firstAirYear,
      lastAirDate: cachedSeries.lastAirDate,
      creator: resolvedCreatorName,
      creators: inputs.creators,
      cast: inputs.cast,
      crew: inputs.crew,
      network: cachedSeries.network ?? normalizedTmdbDetail?.network ?? null,
      episodeRuntime:
        cachedSeries.episodeRuntime ?? normalizedTmdbDetail?.episodeRuntime ?? null,
      numberOfSeasons:
        cachedSeries.numberOfSeasons ?? normalizedTmdbDetail?.numberOfSeasons ?? null,
      numberOfEpisodes: tmdbDetail
        ? tmdbDetail.seasons
            .filter((season) => season.season_number > 0)
            .reduce((sum, season) => sum + (season.episode_count ?? 0), 0) || null
        : cachedSeries.numberOfEpisodes ?? normalizedTmdbDetail?.numberOfEpisodes ?? null,
      status: cachedSeries.status ?? normalizedTmdbDetail?.status ?? null,
      overview: localizedText.overview,
      tagline: localizedText.tagline,
      languageCode: cachedSeries.languageCode ?? normalizedTmdbDetail?.languageCode ?? null,
      genres: inputs.localizedGenres ?? normalizeSeriesGenres(cachedSeries.genres),
      globalRating: tmdbRatingOutOfTen,
      globalRatingVoteCount:
        tmdbDetail && tmdbDetail.vote_count > 0 ? tmdbDetail.vote_count : null,
      inProduction: tmdbDetail ? tmdbDetail.in_production : null,
      seasons: mappedSeasons,
      translationFallback: localizedText.translationFallback,
    },
    logsCount: inputs.logsCount,
    reviewCount: inputs.reviewsTotalCount + inputs.seasonEpisodeReviews.length,
    userRating: inputs.viewerUserId
      ? {
          diaryEntryId: inputs.viewerDiary?.id ?? null,
          reviewId: inputs.viewerReview?.id ?? null,
          watchedDate: inputs.viewerDiary?.watchedDate ?? null,
          rewatch: inputs.viewerDiary?.rewatch ?? false,
          rating: inputs.viewerRating,
          reviewContent: inputs.viewerReview?.content ?? null,
          reviewContainsSpoilers: inputs.viewerReview?.containsSpoilers ?? null,
        }
      : null,
    reviewsSort: inputs.reviewsSort,
    reviews: sortedReviews,
    reviewsPage: inputs.reviewsPage,
    reviewsLimit: inputs.reviewsLimit,
    // Tracks the series-level page, not the combined reviewCount above.
    reviewsHasMore: inputs.reviewsPage * inputs.reviewsLimit < inputs.reviewsTotalCount,
    ratingBreakdown: {
      totalRatedReviews: ratingBreakdown.totalRatedReviews,
      averageRating: ratingBreakdown.averageRating,
      buckets: ratingBreakdown.buckets,
    },
    similar,
    viewerTracking: inputs.viewerTracking,
  };
};
