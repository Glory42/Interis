import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import {
  detachedReviewMetadata,
  isCommentKind,
  patchFeedEngagement,
  postEditExcerptRule,
  reviewDeleteEffect,
  reviewEditRule,
  truncateExcerpt,
} from "@interis/core";
import { feedKeys } from "@/features/feed/hooks/useFeed";
import type { FeedItem, FeedRow, FeedTitleGroup, GroupedFeedPage } from "@/features/feed/types";
import { restoreQueries, type QuerySnapshot } from "@/lib/query-optimistic";

// What a change is about: one Review, Post or Comment, wherever the feed shows it.
export type FeedTarget =
  | { review: string }
  | { post: string }
  | { comment: string };

export type FeedChange =
  | { type: "liked" }
  | { type: "unliked" }
  | { type: "comment-added" }
  | { type: "comment-removed" }
  | { type: "review-edited"; content: string; containsSpoilers: boolean }
  | { type: "review-deleted" }
  | { type: "post-edited"; content: string }
  | { type: "comment-edited"; content: string };

type GroupedFeedData = InfiniteData<GroupedFeedPage, string | undefined>;

const itemMatches = (item: FeedItem, target: FeedTarget): boolean => {
  if ("review" in target) return item.review?.id === target.review || item.metadata.reviewId === target.review;
  if ("post" in target) return item.post?.id === target.post || item.metadata.postId === target.post;
  return item.metadata.commentId === target.comment && isCommentKind(item.kind);
};

const groupMatches = (group: FeedTitleGroup, target: FeedTarget): boolean =>
  "review" in target && group.review?.id === target.review;

// Returns null when the change removes the item from the feed.
const patchItem = (item: FeedItem, change: FeedChange): FeedItem | null => {
  switch (change.type) {
    case "review-edited": {
      const rule = reviewEditRule(item.kind, change.content, change.containsSpoilers);
      return {
        ...item,
        review: item.review
          ? { ...item.review, content: change.content, containsSpoilers: change.containsSpoilers }
          : item.review,
        metadata: rule.updatesExcerpt
          ? { ...item.metadata, excerpt: rule.excerpt, containsSpoilers: rule.containsSpoilers }
          : item.metadata,
      };
    }
    case "review-deleted":
      if (reviewDeleteEffect(item.kind) === "remove") return null;
      return {
        ...item,
        review: null,
        metadata: { ...item.metadata, ...detachedReviewMetadata() },
      };
    case "post-edited": {
      const rule = postEditExcerptRule(item.kind, change.content);
      return {
        ...item,
        post: item.post ? { ...item.post, content: change.content } : item.post,
        metadata: rule.updatesExcerpt ? { ...item.metadata, excerpt: rule.excerpt } : item.metadata,
      };
    }
    case "comment-edited":
      return { ...item, metadata: { ...item.metadata, excerpt: truncateExcerpt(change.content) } };
    default:
      return { ...item, engagement: patchFeedEngagement(item.engagement, change.type) };
  }
};

const patchGroup = (group: FeedTitleGroup, change: FeedChange): FeedTitleGroup => {
  switch (change.type) {
    case "review-edited":
      return group.review
        ? { ...group, review: { ...group.review, content: change.content, containsSpoilers: change.containsSpoilers } }
        : group;
    case "review-deleted":
      return { ...group, review: null, engagement: { likeCount: 0, commentCount: 0, viewerHasLiked: null } };
    case "post-edited":
    case "comment-edited":
      return group;
    default:
      return { ...group, engagement: patchFeedEngagement(group.engagement, change.type) };
  }
};

// Returns null when the change removes the row from the feed.
const patchRow = (row: FeedRow, target: FeedTarget, change: FeedChange): FeedRow | null => {
  switch (row.kind) {
    case "title":
      return groupMatches(row.group, target) ? { ...row, group: patchGroup(row.group, change) } : row;
    case "episodes":
      return row.groups.some((group) => groupMatches(group, target))
        ? { ...row, groups: row.groups.map((group) => (groupMatches(group, target) ? patchGroup(group, change) : group)) }
        : row;
    case "activity": {
      if (!itemMatches(row.item, target)) return row;
      const item = patchItem(row.item, change);
      return item ? { ...row, item } : null;
    }
    default:
      return row;
  }
};

export type FeedSnapshot = QuerySnapshot;

// Applies one change to every cached grouped-feed page (every filter) where the
// target shows, and returns the snapshot `restoreFeed` rolls back to.
export const patchFeed = async (
  queryClient: QueryClient,
  target: FeedTarget,
  change: FeedChange,
): Promise<FeedSnapshot> => {
  const filter = { queryKey: feedKeys.groupedRoot() };
  // A refetch landing after the patch would overwrite it.
  await queryClient.cancelQueries(filter);
  const snapshot = queryClient.getQueriesData<GroupedFeedData>(filter);

  queryClient.setQueriesData<GroupedFeedData>(filter, (old) =>
    old
      ? {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            rows: page.rows.flatMap((row) => patchRow(row, target, change) ?? []),
          })),
        }
      : old,
  );

  return snapshot;
};

export const restoreFeed = (queryClient: QueryClient, snapshot: FeedSnapshot | undefined): void => {
  restoreQueries(queryClient, snapshot ?? []);
};

// Refetches the Following Feed, every filter; the other feed queries are left alone.
export const invalidateFollowingFeed = (queryClient: QueryClient): Promise<void> =>
  queryClient.invalidateQueries({ queryKey: feedKeys.groupedRoot() });
