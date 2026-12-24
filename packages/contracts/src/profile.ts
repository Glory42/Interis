import { z } from "zod";
import { mediaTypeSchema } from "./shared";

export const likedReviewSchema = z.object({
  id: z.string(),
  content: z.string(),
  containsSpoilers: z.boolean(),
  createdAt: z.string(),
  likedAt: z.string(),
  mediaType: mediaTypeSchema,
  reviewerUsername: z.string(),
  reviewerDisplayUsername: z.string().nullable().optional(),
  mediaTitle: z.string().nullable(),
  mediaPosterPath: z.string().nullable(),
  mediaTmdbId: z.number().int().nullable(),
  mediaReleaseYear: z.number().int().nullable(),
});

export const userReviewSchema = z
  .object({
    id: z.string(),
    content: z.string(),
    containsSpoilers: z.boolean(),
    rating: z.number().nullable().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
    mediaType: mediaTypeSchema.default("movie"),
  })
  .passthrough();

export const userInteractionFilmSchema = z
  .object({
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
    runtime: z.number().int().nullable(),
    genres: z.array(z.object({ id: z.number().int(), name: z.string() })).nullish(),
    mediaType: mediaTypeSchema.default("movie"),
    lastInteractionAt: z.string(),
  })
  .passthrough();

export const userMediaShelfSchema = z.object({
  items: z.array(userInteractionFilmSchema),
  total: z.number().int().nonnegative(),
  counts: z.object({
    movie: z.number().int().nonnegative(),
    tv: z.number().int().nonnegative(),
  }),
});

export const diaryItemSchema = z.object({
  id: z.string(),
  mediaType: mediaTypeSchema,
  watchedDate: z.string(),
  rating: z.number().nullable(),
  rewatch: z.boolean(),
  liked: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  media: z.object({
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
  }),
  review: z
    .object({
      id: z.string(),
      content: z.string(),
      containsSpoilers: z.boolean(),
      createdAt: z.string(),
    })
    .nullable(),
  tags: z.array(z.string()).default([]),
  note: z.string().nullable().optional(),
});

export const currentlyWatchingSeriesSchema = z.object({
  tmdbId: z.number().int(),
  title: z.string(),
  posterPath: z.string().nullable(),
  backdropPath: z.string().nullable(),
  firstAirYear: z.number().int().nullable(),
  numberOfSeasons: z.number().int().nullable(),
  numberOfEpisodes: z.number().int().nullable(),
  watchedEpisodesCount: z.number().int(),
  progressPercent: z.number(),
  lastWatchedAt: z.string(),
  currentEpisode: z
    .object({
      seasonNumber: z.number().int(),
      episodeNumber: z.number().int(),
      name: z.string(),
    })
    .nullable(),
});

export const diaryItemListSchema = z.array(diaryItemSchema);
export const currentlyWatchingListSchema = z.array(currentlyWatchingSeriesSchema);

export type LikedReview = z.infer<typeof likedReviewSchema>;
export type UserReview = z.infer<typeof userReviewSchema>;
export type UserInteractionFilm = z.infer<typeof userInteractionFilmSchema>;
export type UserMediaShelfPage = z.infer<typeof userMediaShelfSchema>;
export type DiaryItem = z.infer<typeof diaryItemSchema>;
export type CurrentlyWatchingSeries = z.infer<typeof currentlyWatchingSeriesSchema>;
