import { z } from "zod";
import { REVIEW_MAX_LENGTH, mediaTypeSchema, userSummarySchema } from "./shared";

export const reviewRecordSchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    mediaType: z.string(),
    mediaSource: z.string(),
    mediaSourceId: z.string(),
    movieId: z.number().int().nullable().optional(),
    diaryEntryId: z.string().nullable().optional(),
    serialDiaryEntryId: z.string().nullable().optional(),
    content: z.string(),
    containsSpoilers: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .passthrough();

export const reviewRecordResponseSchema = z
  .object({
    review: reviewRecordSchema,
    likeCount: z.number().int().nonnegative(),
  })
  .passthrough();

export const reviewCommentSchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    reviewId: z.string(),
    content: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
    authorUsername: z.string(),
    authorDisplayUsername: z.string().nullable(),
    authorAvatarUrl: z.string().nullable(),
  })
  .passthrough();

export const reviewCommentListSchema = z.array(reviewCommentSchema);

export const addReviewCommentInputSchema = z.object({
  content: z.string().trim().min(1).max(2000),
});

export const updateReviewInputSchema = z
  .object({
    content: z.string().trim().min(1).max(REVIEW_MAX_LENGTH).optional(),
    containsSpoilers: z.boolean().optional(),
  })
  .refine((input) => input.content !== undefined || input.containsSpoilers !== undefined, {
    message: "At least one review field must be provided",
  });

export const updatedReviewSchema = z
  .object({
    id: z.string(),
    content: z.string(),
    containsSpoilers: z.boolean(),
    updatedAt: z.string(),
    mediaType: z.string().optional(),
    mediaSourceId: z.string().optional(),
  })
  .passthrough();

export const reviewDetailSchema = z.object({
  id: z.string(),
  mediaType: mediaTypeSchema,
  content: z.string(),
  containsSpoilers: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
  rating: z.number().nullable(),
  // Whether the review's author liked the title (the heart toggled while logging).
  liked: z.boolean().optional().default(false),
  log: z
    .object({
      id: z.string(),
      watchedDate: z.string(),
      rating: z.number().nullable(),
      rewatch: z.boolean(),
    })
    .nullable()
    .default(null),
  author: userSummarySchema,
  media: z.object({
    tmdbId: z.number().int().positive(),
    title: z.string(),
    posterPath: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
    genres: z
      .array(z.object({ id: z.number().int(), name: z.string() }))
      .nullish()
      .transform((value) => value ?? []),
    director: z.string().nullable(),
    creator: z.string().nullable(),
    translationFallback: z.boolean().default(false),
  }),
  engagement: z.object({
    likeCount: z.number().int().nonnegative(),
    commentCount: z.number().int().nonnegative(),
    viewerHasLiked: z.boolean().nullable(),
  }),
});

export const myTitleReviewSchema = z.object({
  id: z.string(),
  content: z.string(),
  containsSpoilers: z.boolean(),
  diaryEntryId: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  rating: z.number().nullable(),
  rewatch: z.boolean().nullable().default(null),
  watchedDate: z.string().nullable(),
});

export const myTitleReviewListSchema = z.array(myTitleReviewSchema);
export const likeReviewResponseSchema = z.object({
  liked: z.boolean(),
  alreadyLiked: z.boolean().optional(),
});
export const unlikeReviewResponseSchema = z.object({ liked: z.literal(false) });

export type ReviewComment = z.infer<typeof reviewCommentSchema>;
export type ReviewMediaType = z.infer<typeof mediaTypeSchema>;
export type UpdatedReview = z.infer<typeof updatedReviewSchema>;
export type AddReviewCommentInput = z.infer<typeof addReviewCommentInputSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewInputSchema>;
export type ReviewDetail = z.infer<typeof reviewDetailSchema>;
export type MyTitleReview = z.infer<typeof myTitleReviewSchema>;
