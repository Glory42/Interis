import { z } from "zod";
import { apiRequest, type QueryRequestOptions } from "@/lib/api-client";
import { viewerTimeZone } from "@/lib/time";
import { feedRowSchema, type FeedRow } from "@/features/feed/types";
import {
  currentlyWatchingListSchema,
  diaryItemListSchema,
  likedListSchema,
  likedReviewSchema,
  publicTop4ResponseSchema,
  profileUpdateResponseSchema,
  publicProfileSchema,
  userMediaShelfSchema,
  userReviewSchema,
  userSummarySchema,
  type CurrentlyWatchingSeries,
  type DiaryItem,
  type LikedList,
  type LikedReview,
  type PublicTop4Response,
  type ProfileUpdateResponse,
  type PublicProfile,
  type UpdateProfileInput,
  type UserInteractionFilm,
  type UserMediaShelfPage,
  type UserReview,
} from "@/types/api";

export type {
  CurrentlyWatchingSeries,
  DiaryItem,
  LikedList,
  LikedReview,
  UserInteractionFilm,
  UserMediaShelfPage,
  UserReview,
};
export type UserMediaShelfType = "all" | "movie" | "tv";

const userReviewListSchema = z.array(userReviewSchema);

const getUserMediaShelf = async (
  path: "likes" | "watchlist",
  username: string,
  query: { type: UserMediaShelfType; limit: number; offset: number },
  options: QueryRequestOptions,
): Promise<UserMediaShelfPage> => {
  const params = new URLSearchParams({
    type: query.type,
    limit: String(query.limit),
    offset: String(query.offset),
  });
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}/${path}?${params.toString()}`,
    { method: "GET", signal: options.signal },
  );

  return userMediaShelfSchema.parse(response);
};

const userSearchResultSchema = userSummarySchema;

const userSearchResultListSchema = z.array(userSearchResultSchema);

const normalizeRecentLimit = (limit: number, fallback: number, max = 300): number => {
  if (!Number.isFinite(limit)) {
    return fallback;
  }

  return Math.max(1, Math.min(Math.floor(limit), max));
};

const encodePathSegment = (value: string): string => {
  return encodeURIComponent(value);
};

export type UserTopPicks = PublicTop4Response;
export type UserTopPickCategory = UserTopPicks["categories"][number];
export type UserTopPickItem = UserTopPickCategory["items"][number];
// The profile overview's rows, folded and split into the viewer's days like the Following Feed.
export type UserRecentActivity = FeedRow;
export type UserSearchResult = z.infer<typeof userSearchResultSchema>;

export const getUserProfile = async (
  username: string,
  options: QueryRequestOptions = {},
): Promise<PublicProfile> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}`,
    {
      method: "GET",
      signal: options.signal,
    },
  );

  return publicProfileSchema.parse(response);
};

const toPaginationParams = (limit: number, offset: number): string =>
  new URLSearchParams({ limit: String(limit), offset: String(offset) }).toString();

export const getUserReviews = async (
  username: string,
  limit: number,
  offset: number,
  options: QueryRequestOptions = {},
): Promise<UserReview[]> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}/reviews?${toPaginationParams(limit, offset)}`,
    {
      method: "GET",
      signal: options.signal,
    },
  );

  return userReviewListSchema.parse(response);
};

export const getUserLikedFilms = (
  username: string,
  query: { type: UserMediaShelfType; limit: number; offset: number },
  options: QueryRequestOptions = {},
): Promise<UserMediaShelfPage> => getUserMediaShelf("likes", username, query, options);

export const getUserLikedReviews = async (
  username: string,
  limit: number,
  offset: number,
  options: QueryRequestOptions = {},
): Promise<LikedReview[]> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}/liked-reviews?${toPaginationParams(limit, offset)}`,
    { method: "GET", signal: options.signal },
  );
  return z.array(likedReviewSchema).parse(response);
};

export const getUserLikedLists = async (
  username: string,
  limit: number,
  offset: number,
  options: QueryRequestOptions = {},
): Promise<LikedList[]> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}/liked-lists?${toPaginationParams(limit, offset)}`,
    { method: "GET", signal: options.signal },
  );
  return z.array(likedListSchema).parse(response);
};

export const getUserWatchlist = (
  username: string,
  query: { type: UserMediaShelfType; limit: number; offset: number },
  options: QueryRequestOptions = {},
): Promise<UserMediaShelfPage> => getUserMediaShelf("watchlist", username, query, options);

// `tag` filters the diary by one Diary Tag, server-side.
export const getUserDiary = async (
  username: string,
  limit: number,
  offset: number,
  options: QueryRequestOptions & { tag?: string } = {},
): Promise<DiaryItem[]> => {
  const tagParam = options.tag ? `&tag=${encodeURIComponent(options.tag)}` : "";
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}/diary?${toPaginationParams(limit, offset)}${tagParam}`,
    {
      method: "GET",
      cache: "no-store",
      signal: options.signal,
    },
  );

  return diaryItemListSchema.parse(response);
};

export const getUserCurrentlyWatching = async (
  username: string,
  limit = 10,
  options: QueryRequestOptions = {},
): Promise<CurrentlyWatchingSeries[]> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}/serials/currently-watching?limit=${normalizeRecentLimit(limit, 10, 30)}`,
    {
      method: "GET",
      cache: "no-store",
      signal: options.signal,
    },
  );

  return currentlyWatchingListSchema.parse(response);
};

export const getUserTopPicks = async (
  username: string,
  options: QueryRequestOptions = {},
): Promise<UserTopPicks> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}/top4`,
    {
      method: "GET",
      cache: "no-store",
      signal: options.signal,
    },
  );

  return publicTop4ResponseSchema.parse(response);
};

export const getUserRecentActivity = async (
  username: string,
  limit = 20,
  options: QueryRequestOptions = {},
): Promise<UserRecentActivity[]> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodePathSegment(username)}/recent/grouped?limit=${normalizeRecentLimit(limit, 20)}&tz=${encodeURIComponent(viewerTimeZone())}`,
    {
      method: "GET",
      cache: "no-store",
      signal: options.signal,
    },
  );

  return z.array(feedRowSchema).parse(response);
};

export const searchUsers = async (
  query: string,
  input: { limit?: number } = {},
  options: QueryRequestOptions = {},
): Promise<UserSearchResult[]> => {
  const normalizedQuery = query.trim();
  if (normalizedQuery.length === 0) {
    return [];
  }

  const searchParams = new URLSearchParams({
    query: normalizedQuery,
  });

  if (typeof input.limit === "number" && Number.isFinite(input.limit)) {
    searchParams.set(
      "limit",
      String(Math.max(1, Math.min(20, Math.floor(input.limit)))),
    );
  }

  const response = await apiRequest<unknown>(`/api/users?${searchParams.toString()}`, {
    method: "GET",
    signal: options.signal,
  });

  return userSearchResultListSchema.parse(response);
};

export const updateMyProfile = async (
  payload: UpdateProfileInput,
): Promise<ProfileUpdateResponse> => {
  const response = await apiRequest<unknown, UpdateProfileInput>("/api/users/me", {
    method: "PUT",
    body: payload,
  });

  return profileUpdateResponseSchema.parse(response);
};
