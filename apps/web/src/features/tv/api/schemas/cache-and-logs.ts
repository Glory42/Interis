import { z } from "zod";
import { REVIEW_MAX_LENGTH, diaryNoteInputSchema, diaryTagsInputSchema } from "@/types/api";
import { seriesGenreSchema } from "./shared";

export const cachedSeriesSchema = z
  .object({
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
    network: z.string().nullable(),
    episodeRuntime: z.number().int().nullable(),
    numberOfSeasons: z.number().int().nullable(),
    numberOfEpisodes: z.number().int().nullable(),
    status: z.string().nullable(),
    overview: z.string().nullable(),
    tagline: z.string().nullable(),
    languageCode: z.string().nullable(),
    genres: z.array(seriesGenreSchema).nullish(),
    cachedAt: z.string(),
    translationFallback: z.boolean().default(false),
  })
  .passthrough();

export const trendingSeriesSchema = z.object({
  tmdbId: z.number().int().positive(),
  title: z.string(),
  posterPath: z.string().nullable(),
  firstAirYear: z.number().int().nullable(),
  translationFallback: z.boolean().default(false),
});

export const trendingSeriesListSchema = z.array(trendingSeriesSchema);

export const seriesDiaryEntrySchema = z.object({
  id: z.string(),
  watchedDate: z.string(),
  rating: z.number().nullable(),
  rewatch: z.boolean(),
  seriesId: z.number().int(),
  createdAt: z.string(),
  updatedAt: z.string(),
  seriesTmdbId: z.number().int(),
  seriesTitle: z.string(),
  seriesPosterPath: z.string().nullable(),
  seriesFirstAirYear: z.number().int().nullable(),
  reviewId: z.string().nullable(),
  reviewContent: z.string().nullable(),
  reviewContainsSpoilers: z.boolean().nullable(),
  reviewCreatedAt: z.string().nullable(),
  translationFallback: z.boolean().default(false),
});

export const seriesDiaryListSchema = z.array(seriesDiaryEntrySchema);

export const updateSeriesLogInputSchema = z.object({
  watchedDate: z.string().optional(),
  rating: z.number().min(0.5).max(10).multipleOf(0.5).nullable().optional(),
  rewatch: z.boolean().optional(),
  // Text writes the attached Review, null or blank deletes it, omitted leaves it.
  review: z.string().max(REVIEW_MAX_LENGTH).nullable().optional(),
  containsSpoilers: z.boolean().optional(),
  // Null or blank clears the private note; tags replace the whole set.
  note: diaryNoteInputSchema.nullable().optional(),
  tags: diaryTagsInputSchema.optional(),
});

export const seriesLogSchema = z.object({
  diaryEntryId: z.string(),
  watchedDate: z.string(),
  rating: z.number().nullable(),
  rewatch: z.boolean(),
  createdAt: z.string(),
  username: z.string(),
  userDisplayName: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  reviewContent: z.string().nullable(),
  reviewContainsSpoilers: z.boolean().nullable(),
  reviewUpdatedAt: z.string().nullable(),
  translationFallback: z.boolean().default(false),
});

export const seriesLogsListSchema = z.array(seriesLogSchema);
