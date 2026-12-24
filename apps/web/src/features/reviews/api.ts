import { apiRequest, type QueryRequestOptions } from "@/lib/api-client";
import {
  addReviewCommentInputSchema,
  likeReviewResponseSchema,
  myTitleReviewListSchema,
  reviewCommentListSchema,
  reviewCommentSchema,
  reviewDetailSchema,
  unlikeReviewResponseSchema,
  updateReviewInputSchema,
  updatedReviewSchema,
  type AddReviewCommentInput,
  type MyTitleReview,
  type ReviewComment,
  type ReviewDetail,
  type ReviewMediaType,
  type UpdateReviewInput,
  type UpdatedReview,
} from "@/types/api";

export type { ReviewComment, ReviewDetail, MyTitleReview, ReviewMediaType, UpdatedReview };

// Which title's reviews to list: a movie or series, or one season/episode.
export type MyTitleReviewsQuery =
  | { mediaType: "movie" | "tv"; tmdbId: number }
  | { mediaType: "tv_season"; tmdbId: number; seasonNumber: number }
  | { mediaType: "tv_episode"; tmdbId: number; seasonNumber: number; episodeNumber: number };


const toReviewBasePath = (reviewId: string): string => {
  return `/api/reviews/${encodeURIComponent(reviewId)}`;
};

export const getProfileReviewDetail = async (
  username: string,
  reviewId: string,
  options: QueryRequestOptions = {},
): Promise<ReviewDetail> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodeURIComponent(username)}/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: "GET",
      cache: "no-store",
      signal: options.signal,
    },
  );

  return reviewDetailSchema.parse(response);
};

export const getReviewComments = async (
  reviewId: string,
): Promise<ReviewComment[]> => {
  const response = await apiRequest<unknown>(`${toReviewBasePath(reviewId)}/comments`, {
    method: "GET",
  });

  return reviewCommentListSchema.parse(response);
};

export const addReviewComment = async (
  reviewId: string,
  input: AddReviewCommentInput,
): Promise<ReviewComment> => {
  const payload = addReviewCommentInputSchema.parse(input);

  const response = await apiRequest<unknown, AddReviewCommentInput>(
    `${toReviewBasePath(reviewId)}/comments`,
    {
      method: "POST",
      body: payload,
    },
  );

  return reviewCommentSchema.parse(response);
};

export const updateReviewComment = async (
  commentId: string,
  input: AddReviewCommentInput,
): Promise<ReviewComment> => {
  const payload = addReviewCommentInputSchema.parse(input);

  const response = await apiRequest<unknown, AddReviewCommentInput>(
    `/api/reviews/comments/${encodeURIComponent(commentId)}`,
    {
      method: "PUT",
      body: payload,
    },
  );

  return reviewCommentSchema.parse(response);
};

export const deleteReviewComment = async (commentId: string): Promise<void> => {
  await apiRequest<unknown>(`/api/reviews/comments/${encodeURIComponent(commentId)}`, {
    method: "DELETE",
  });
};

export const likeReview = async (reviewId: string) => {
  const response = await apiRequest<unknown>(`${toReviewBasePath(reviewId)}/like`, {
    method: "POST",
  });

  return likeReviewResponseSchema.parse(response);
};

export const unlikeReview = async (reviewId: string) => {
  const response = await apiRequest<unknown>(`${toReviewBasePath(reviewId)}/like`, {
    method: "DELETE",
  });

  return unlikeReviewResponseSchema.parse(response);
};

export const updateReview = async (
  reviewId: string,
  input: UpdateReviewInput,
): Promise<UpdatedReview> => {
  const payload = updateReviewInputSchema.parse(input);

  const response = await apiRequest<unknown, UpdateReviewInput>(
    `${toReviewBasePath(reviewId)}`,
    {
      method: "PUT",
      body: payload,
    },
  );

  return updatedReviewSchema.parse(response);
};

export const deleteReview = async (reviewId: string): Promise<void> => {
  await apiRequest<unknown>(toReviewBasePath(reviewId), { method: "DELETE" });
};

// The viewer's own reviews of one title, newest first.
export const getMyTitleReviews = async (
  query: MyTitleReviewsQuery,
): Promise<MyTitleReview[]> => {
  const params = new URLSearchParams(
    Object.entries(query).map(([key, value]) => [key, String(value)]),
  );
  const response = await apiRequest<unknown>(`/api/reviews/mine?${params.toString()}`, {
    method: "GET",
  });

  return myTitleReviewListSchema.parse(response);
};
