import { apiRequest, type QueryRequestOptions } from "@/lib/api-client";
import {
  followActionResponseSchema,
  followStateSchema,
  followSuggestionSchema,
  followUserSchema,
  followingStatusSchema,
  type FollowActionResponse,
  type FollowState,
  type FollowSuggestion,
  type FollowUser,
} from "@/types/api";

export type { FollowState, FollowActionResponse, FollowUser, FollowSuggestion };

export const getIsFollowing = async (username: string): Promise<FollowState> => {
  const response = await apiRequest<unknown>(
    `/api/social/is-following/${encodeURIComponent(username)}`,
    {
      method: "GET",
    },
  );

  return followStateSchema.parse(response);
};

export const followUser = async (username: string): Promise<FollowActionResponse> => {
  const response = await apiRequest<unknown>(
    `/api/social/follow/${encodeURIComponent(username)}`,
    {
      method: "POST",
    },
  );

  return followActionResponseSchema.parse(response);
};

export const unfollowUser = async (username: string): Promise<FollowActionResponse> => {
  const response = await apiRequest<unknown>(
    `/api/social/follow/${encodeURIComponent(username)}`,
    {
      method: "DELETE",
    },
  );

  return followActionResponseSchema.parse(response);
};

export const getFollowers = async (username: string): Promise<FollowUser[]> => {
  const response = await apiRequest<unknown>(
    `/api/social/followers/${encodeURIComponent(username)}`,
    { method: "GET" },
  );
  return followUserSchema.array().parse(response);
};

export const getFollowing = async (username: string): Promise<FollowUser[]> => {
  const response = await apiRequest<unknown>(
    `/api/social/following/${encodeURIComponent(username)}`,
    { method: "GET" },
  );
  return followUserSchema.array().parse(response);
};

export const removeFollower = async (username: string): Promise<FollowActionResponse> => {
  const response = await apiRequest<unknown>(
    `/api/social/follower/${encodeURIComponent(username)}`,
    { method: "DELETE" },
  );
  return followActionResponseSchema.parse(response);
};

// The API caps one lookup at 60 user ids.
export const VIEWER_FOLLOWS_MAX_IDS = 60;

// Which of `userIdsParam` (comma-separated ids) the signed-in viewer follows.
export const getViewerFollows = async (
  userIdsParam: string,
  options: QueryRequestOptions = {},
): Promise<string[]> => {
  const response = await apiRequest<unknown>(
    `/api/social/following-status?userIds=${encodeURIComponent(userIdsParam)}`,
    { method: "GET", signal: options.signal },
  );
  return followingStatusSchema.parse(response).followingIds;
};

// People to follow, best taste match first (excludes anyone already followed).
export const getFollowSuggestions = async (
  limit: number,
  options: QueryRequestOptions = {},
): Promise<FollowSuggestion[]> => {
  const response = await apiRequest<unknown>(`/api/social/suggestions?limit=${limit}`, {
    method: "GET",
    signal: options.signal,
  });
  return followSuggestionSchema.array().parse(response);
};
