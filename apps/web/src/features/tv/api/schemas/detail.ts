import { z } from "zod";
import { personLinkSchema } from "@/features/people/shared";
import { seriesGenreSchema, viewerInteractionSchema } from "./shared";

// The API nests the watched-episode count in viewerInteraction; it's lifted
// onto the season so guests simply read 0.
const seriesDetailSeasonSchema = z
  .object({
    id: z.number().int().positive(),
    seasonNumber: z.number().int(),
    name: z.string(),
    episodeCount: z.number().int().nullable(),
    airDate: z.string().nullable(),
    posterPath: z.string().nullable(),
    viewerInteraction: viewerInteractionSchema,
    watchedEpisodeCount: z.number().int().nonnegative().optional(),
    translationFallback: z.boolean().default(false),
  })
  .transform(({ watchedEpisodeCount, ...season }) => ({
    ...season,
    watchedEpisodeCount: watchedEpisodeCount ?? season.viewerInteraction?.watchedEpisodeCount ?? 0,
  }));

const seriesDetailSeriesSchema = z.object({
  // 0 = a series the API hasn't saved locally yet (read paths don't insert rows).
  id: z.number().int().nonnegative(),
  tmdbId: z.number().int().positive(),
  title: z.string(),
  originalTitle: z.string().nullable(),
  posterPath: z.string().nullable(),
  backdropPath: z.string().nullable(),
  firstAirDate: z.string().nullable(),
  firstAirYear: z.number().int().nullable(),
  lastAirDate: z.string().nullable(),
  creator: z.string().nullable(),
  creators: z.array(personLinkSchema).default([]),
  cast: z.array(personLinkSchema).default([]),
  crew: z.array(personLinkSchema).default([]),
  network: z.string().nullable(),
  episodeRuntime: z.number().int().nullable(),
  numberOfSeasons: z.number().int().nullable(),
  numberOfEpisodes: z.number().int().nullable(),
  status: z.string().nullable(),
  overview: z.string().nullable(),
  tagline: z.string().nullable(),
  languageCode: z.string().nullable(),
  genres: z.array(seriesGenreSchema),
  globalRating: z.number().nullable(),
  globalRatingVoteCount: z.number().int().nullable(),
  inProduction: z.boolean().nullable(),
  seasons: z.array(seriesDetailSeasonSchema),
  translationFallback: z.boolean().default(false),
});

export const seriesDetailReviewSortSchema = z.enum(["popular", "recent", "following"]);

const seriesDetailUserRatingSchema = z
  .object({
    diaryEntryId: z.string().nullable(),
    reviewId: z.string().nullable(),
    watchedDate: z.string().nullable(),
    rewatch: z.boolean(),
    rating: z.number().nullable(),
    reviewContent: z.string().nullable(),
    reviewContainsSpoilers: z.boolean().nullable(),
  })
  .nullable();

const seriesDetailReviewSchema = z.object({
  id: z.string(),
  content: z.string(),
  containsSpoilers: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  watchedDate: z.string().nullable(),
  rating: z.number().nullable(),
  likeCount: z.number().int().nonnegative(),
  viewerHasLiked: z.boolean(),
  author: z.object({
    id: z.string(),
    username: z.string(),
    displayUsername: z.string().nullable(),
    avatarUrl: z.string().nullable(),
  }),
  context: z
    .object({
      seasonNumber: z.number().int(),
      episodeNumber: z.number().int().nullable(),
      episodeName: z.string().nullable(),
      translationFallback: z.boolean().default(false),
    })
    .nullable(),
});

const seriesDetailRatingBreakdownBucketSchema = z.object({
  ratingValue: z.number().int().min(1).max(10),
  count: z.number().int().nonnegative(),
  percentage: z.number().int().min(0).max(100),
});

const similarSeriesItemSchema = z.object({
  tmdbId: z.number().int(),
  title: z.string(),
  posterPath: z.string().nullable(),
  firstAirYear: z.number().int().nullable(),
  translationFallback: z.boolean().default(false),
});

const seriesDetailViewerTrackingSchema = z
  .object({
    watchedEpisodesCount: z.number().int().nonnegative(),
    watchedEpisodes: z.array(
      z.object({
        seasonNumber: z.number().int(),
        episodeNumber: z.number().int(),
      }),
    ),
    currentEpisode: z
      .object({
        seasonNumber: z.number().int(),
        episodeNumber: z.number().int(),
        name: z.string(),
      })
      .nullable(),
    ratingsCount: z.number().int().nonnegative(),
    likesCount: z.number().int().nonnegative(),
    reviewsCount: z.number().int().nonnegative(),
  })
  .nullable();

export const seriesDetailResponseSchema = z.object({
  series: seriesDetailSeriesSchema,
  logsCount: z.number().int().nonnegative(),
  reviewCount: z.number().int().nonnegative(),
  userRating: seriesDetailUserRatingSchema,
  reviewsSort: seriesDetailReviewSortSchema,
  reviews: z.array(seriesDetailReviewSchema),
  reviewsPage: z.number().int().positive(),
  reviewsLimit: z.number().int().positive(),
  reviewsHasMore: z.boolean(),
  ratingBreakdown: z.object({
    totalRatedReviews: z.number().int().nonnegative(),
    averageRating: z.number().nullable(),
    buckets: z.array(seriesDetailRatingBreakdownBucketSchema),
  }),
  similar: z.array(similarSeriesItemSchema),
  viewerTracking: seriesDetailViewerTrackingSchema,
});

export const seriesReviewsPageResponseSchema = z.object({
  items: z.array(seriesDetailReviewSchema),
  sort: seriesDetailReviewSortSchema,
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  totalCount: z.number().int().nonnegative(),
  hasMore: z.boolean(),
});
