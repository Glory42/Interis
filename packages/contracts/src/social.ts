import { z } from "zod";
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
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
    mediaType: mediaTypeSchema,
  })
  .passthrough();

export const feedEngagementSchema = z.object({
  likeCount: z.number().int().nonnegative(),
  commentCount: z.number().int().nonnegative(),
  viewerHasLiked: z.boolean().nullable(),
});

export const feedItemSchema = z
  .object({
    id: z.string(),
    type: z.string(),
    kind: z.string(),
    createdAt: z.string(),
    actor: feedActorSchema,
    movie: feedMovieSchema.nullable(),
    post: z.record(z.string(), z.unknown()).nullable(),
    review: z.record(z.string(), z.unknown()).nullable(),
    metadata: z.record(z.string(), z.unknown()).nullable(),
    engagement: feedEngagementSchema,
  })
  .passthrough();

export const feedRowSchema = z
  .object({
    key: z.string(),
    day: z.string(),
    kind: z.enum(["title", "activity", "titles", "follows", "episodes"]),
  })
  .passthrough();

export const groupedFeedPageSchema = z
  .object({
    rows: z.array(feedRowSchema),
    nextCursor: z.string().nullable(),
  })
  .passthrough();

export type FollowState = z.infer<typeof followStateSchema>;
export type FollowActionResponse = z.infer<typeof followActionResponseSchema>;
export type FollowUser = z.infer<typeof followUserSchema>;
export type FollowSuggestion = z.infer<typeof followSuggestionSchema>;
export type FeedItem = z.infer<typeof feedItemSchema>;
export type FeedRow = z.infer<typeof feedRowSchema>;
export type GroupedFeedPage = z.infer<typeof groupedFeedPageSchema>;
