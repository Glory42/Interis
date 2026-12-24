import { FEED_ACTIVITY_KINDS } from "@interis/core";
import { z } from "zod";
import { listSummarySchema } from "./lists";
import { mediaTypeSchema, successResponseSchema, userSummarySchema } from "./shared";

export const followStateSchema = z.object({ isFollowing: z.boolean() }).passthrough();
export const followActionResponseSchema = successResponseSchema;

export const followUserSchema = userSummarySchema
  .extend({
    displayUsername: z.string().nullish(),
    avatarUrl: z.string().nullish(),
  })
  .passthrough();

export const followSuggestionSchema = z
  .object({
    id: z.string(),
    username: z.string(),
    displayUsername: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    sharedCount: z.number().int(),
    agreeTitle: z.string().nullable(),
    followerCount: z.number().int(),
  })
  .passthrough();

export const followingStatusSchema = z.object({
  followingIds: z.array(z.string()),
});

export const feedActivityTypeSchema = z.enum([
  "diary_entry",
  "review",
  "liked_movie",
  "watchlisted_movie",
  "followed_user",
  "created_list",
  "liked_review",
  "commented",
  "post",
]);

export const feedActivityKindSchema = z.enum(FEED_ACTIVITY_KINDS);

export const feedActorSchema = z
  .object({
    id: z.string(),
    username: z.string(),
    displayUsername: z.string().nullable(),
    avatarUrl: z.string().nullable(),
  })
  .passthrough();

export const feedMovieSchema = z
  .object({
    tmdbId: z.number().int().positive(),
    title: z.string(),
    posterPath: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
    mediaType: mediaTypeSchema.default("movie"),
    translationFallback: z.boolean().default(false),
  })
  .passthrough();

export const feedFilmSchema = feedMovieSchema.nullable();
export const feedPostMediaTypeSchema = mediaTypeSchema;

export const feedPostSchema = z
  .object({
    id: z.string(),
    content: z.string(),
    mediaId: z.number().int().nullable(),
    mediaType: feedPostMediaTypeSchema.nullable(),
  })
  .nullable();

export const feedReviewSchema = z
  .object({
    id: z.string(),
    content: z.string(),
    containsSpoilers: z.boolean(),
    rating: z.number().nullable(),
  })
  .nullable();

export const feedMetadataSchema = z.object({
  action: z.string().nullable(),
  excerpt: z.string().nullable(),
  targetUsername: z.string().nullable(),
  rating: z.number().nullable(),
  rewatch: z.boolean().nullable(),
  hasReview: z.boolean().nullable().optional(),
  mediaType: mediaTypeSchema.nullable().optional(),
  containsSpoilers: z.boolean().nullable(),
  reviewId: z.string().nullable(),
  commentId: z.string().nullable(),
  movieId: z.number().nullable(),
  postId: z.string().nullable(),
  postMediaId: z.number().nullable(),
  postMediaType: feedPostMediaTypeSchema.nullable(),
  seasonNumber: z.number().nullable().optional(),
  episodeNumber: z.number().nullable().optional(),
  listId: z.string().nullable().optional(),
  listTitle: z.string().nullable().optional(),
  logId: z.string().nullable().optional(),
  watchedDate: z.string().nullable().optional(),
});

export const feedListPreviewSchema = listSummarySchema
  .pick({
    id: true,
    title: true,
    description: true,
    isRanked: true,
    isPublic: true,
    derivedType: true,
    itemCount: true,
    coverImages: true,
  })
  .passthrough();

export const feedEngagementSchema = z.object({
  likeCount: z.number().int().nonnegative(),
  commentCount: z.number().int().nonnegative(),
  viewerHasLiked: z.boolean().nullable(),
});

export const feedItemSchema = z.object({
  id: z.string(),
  type: feedActivityTypeSchema,
  kind: feedActivityKindSchema,
  createdAt: z.string(),
  actor: feedActorSchema,
  movie: feedFilmSchema,
  post: feedPostSchema,
  review: feedReviewSchema,
  list: feedListPreviewSchema.nullable().optional().default(null),
  metadata: feedMetadataSchema,
  engagement: feedEngagementSchema,
});

export const feedListSchema = z.array(feedItemSchema);

export const trendingFilmSchema = z.object({
  tmdbId: z.number().int().positive(),
  title: z.string(),
  posterPath: z.string().nullable(),
  releaseYear: z.number().int().nullable(),
  translationFallback: z.boolean().default(false),
});

export const trendingFilmListSchema = z.array(trendingFilmSchema);

export const meFeedSummarySchema = z.object({
  id: z.string(),
  username: z.string(),
  displayUsername: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  counts: z.object({
    logs: z.number().int().nonnegative(),
    followers: z.number().int().nonnegative(),
    following: z.number().int().nonnegative(),
  }),
  recentPosters: z.array(
    z.object({
      tmdbId: z.number().int().positive(),
      title: z.string(),
      posterPath: z.string().nullable(),
      translationFallback: z.boolean().default(false),
    }),
  ),
  // The last seven days, today included.
  week: z.object({
    logs: z.number().int().nonnegative(),
    averageRating: z.number().nullable(),
    episodes: z.number().int().nonnegative(),
  }),
  // This year's watch goal, null without one.
  goal: z
    .object({
      year: z.number().int(),
      targetFilms: z.number().int().nullable(),
      targetSeries: z.number().int().nullable(),
      filmsWatched: z.number().int().nonnegative(),
      seriesWatched: z.number().int().nonnegative(),
      reached: z.boolean(),
    })
    .nullable()
    .default(null),
});

export const networkStatsSchema = z.object({
  totalUsers: z.number().int().nonnegative(),
  logsToday: z.number().int().nonnegative(),
  liveReviews: z.number().int().nonnegative(),
});

// One person's actions on one title on one day, merged by the API.
export const feedTitleGroupSchema = z.object({
  kind: z.literal("title"),
  id: z.string(),
  createdAt: z.string(),
  actor: feedActorSchema,
  movie: feedMovieSchema,
  seasonNumber: z.number().int().nullable(),
  episodeNumber: z.number().int().nullable(),
  watched: z.boolean(),
  rewatch: z.boolean(),
  rating: z.number().nullable(),
  liked: z.boolean(),
  watchlisted: z.boolean(),
  review: feedReviewSchema,
  // The newest log in the group; its watch day can be earlier than the log itself.
  log: z
    .object({
      id: z.string(),
      watchedDate: z.string(),
      rating: z.number().nullable(),
      rewatch: z.boolean(),
    })
    .nullable()
    .default(null),
  engagement: feedEngagementSchema,
  itemIds: z.array(z.string()),
});

const feedRowBase = {
  key: z.string(),
  // The viewer's local day ("2026-11-02"), worked out by the API from the sent time zone.
  day: z.string(),
};

// One row the viewer sees, already folded by the API: a title card, a plain
// activity, or a run of likes/watchlist adds, follows, or one show's episodes.
export const feedRowSchema = z.discriminatedUnion("kind", [
  z.object({ ...feedRowBase, kind: z.literal("title"), group: feedTitleGroupSchema }),
  z.object({ ...feedRowBase, kind: z.literal("activity"), item: feedItemSchema }),
  z.object({
    ...feedRowBase,
    kind: z.literal("titles"),
    action: z.enum(["liked", "watchlisted"]),
    actor: feedActorSchema,
    titles: z.array(feedMovieSchema),
  }),
  z.object({
    ...feedRowBase,
    kind: z.literal("follows"),
    actor: feedActorSchema,
    usernames: z.array(z.string()),
  }),
  z.object({
    ...feedRowBase,
    kind: z.literal("episodes"),
    actor: feedActorSchema,
    movie: feedMovieSchema,
    groups: z.array(feedTitleGroupSchema),
  }),
  z.object({
    ...feedRowBase,
    kind: z.literal("lists"),
    createdAt: z.string(),
    actor: feedActorSchema,
    lists: z.array(feedListPreviewSchema),
  }),
]);

export const groupedFeedPageSchema = z.object({
  rows: z.array(feedRowSchema),
  nextCursor: z.string().nullable(),
});

export type FollowState = z.infer<typeof followStateSchema>;
export type FollowActionResponse = z.infer<typeof followActionResponseSchema>;
export type FollowUser = z.infer<typeof followUserSchema>;
export type FollowSuggestion = z.infer<typeof followSuggestionSchema>;
export type FeedActivityType = z.infer<typeof feedActivityTypeSchema>;
export type FeedActivityKind = z.infer<typeof feedActivityKindSchema>;
export type FeedActor = z.infer<typeof feedActorSchema>;
export type FeedMovie = z.infer<typeof feedMovieSchema>;
export type FeedFilm = z.infer<typeof feedFilmSchema>;
export type FeedPostMediaType = z.infer<typeof feedPostMediaTypeSchema>;
export type FeedPost = z.infer<typeof feedPostSchema>;
export type FeedReview = z.infer<typeof feedReviewSchema>;
export type FeedMetadata = z.infer<typeof feedMetadataSchema>;
export type FeedListPreview = z.infer<typeof feedListPreviewSchema>;
export type FeedEngagement = z.infer<typeof feedEngagementSchema>;
export type FeedItem = z.infer<typeof feedItemSchema>;
export type FeedTitleGroup = z.infer<typeof feedTitleGroupSchema>;
export type FeedRow = z.infer<typeof feedRowSchema>;
export type GroupedFeedPage = z.infer<typeof groupedFeedPageSchema>;
export type TrendingFilm = z.infer<typeof trendingFilmSchema>;
export type MeFeedSummary = z.infer<typeof meFeedSummarySchema>;
export type NetworkStats = z.infer<typeof networkStatsSchema>;
