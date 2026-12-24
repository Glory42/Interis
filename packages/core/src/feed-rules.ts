// Feed projection and optimistic-patch rules shared by the API and the web
// cache: excerpt length, activity kinds, live review fields and pure change
// rules. The wire contracts derive their activity-kind enum from this list.

export const ACTIVITY_EXCERPT_LENGTH = 120;

export const FEED_ACTIVITY_KINDS = [
  "diary_entry",
  "review",
  "liked_movie",
  "watchlisted_movie",
  "followed_user",
  "created_list",
  "liked_review",
  "commented",
  "post",
  "liked_comment",
  "liked_post",
  "commented_post",
] as const;

export type FeedActivityKind = (typeof FEED_ACTIVITY_KINDS)[number];

export const truncateExcerpt = (
  content: string,
  length: number = ACTIVITY_EXCERPT_LENGTH,
): string => content.slice(0, length);

export const isReviewTextKind = (kind: FeedActivityKind): boolean =>
  kind === "review" || kind === "liked_review" || kind === "diary_entry";

export const isCommentKind = (kind: FeedActivityKind): boolean =>
  kind === "commented" || kind === "commented_post";

export type LiveReviewFields = {
  hasReview: boolean;
  reviewId: string | null;
  containsSpoilers: boolean | null;
  excerpt: string | null;
};

// The live review's text and flags in place of an activity's copied metadata,
// so an edited or deleted review never shows old text.
export const liveReviewFields = (
  review: { id: string; content: string; containsSpoilers: boolean } | null,
): LiveReviewFields => ({
  hasReview: review !== null,
  reviewId: review?.id ?? null,
  containsSpoilers: review?.containsSpoilers ?? null,
  excerpt: review ? truncateExcerpt(review.content) : null,
});

export type FeedEngagementChange = "liked" | "unliked" | "comment-added" | "comment-removed";

export type FeedEngagementState = {
  likeCount: number;
  commentCount: number;
  viewerHasLiked: boolean | null;
};

export const patchFeedEngagement = <T extends FeedEngagementState>(
  engagement: T,
  change: FeedEngagementChange,
): T => {
  switch (change) {
    case "liked":
      return engagement.viewerHasLiked
        ? engagement
        : { ...engagement, viewerHasLiked: true, likeCount: engagement.likeCount + 1 };
    case "unliked":
      return engagement.viewerHasLiked
        ? { ...engagement, viewerHasLiked: false, likeCount: Math.max(engagement.likeCount - 1, 0) }
        : engagement;
    case "comment-added":
      return { ...engagement, commentCount: engagement.commentCount + 1 };
    case "comment-removed":
      return { ...engagement, commentCount: Math.max(engagement.commentCount - 1, 0) };
  }
};

export type ReviewEditRule = {
  updatesExcerpt: boolean;
  excerpt: string;
  containsSpoilers: boolean;
};

export const reviewEditRule = (
  kind: FeedActivityKind,
  content: string,
  containsSpoilers: boolean,
): ReviewEditRule => ({
  updatesExcerpt: isReviewTextKind(kind),
  excerpt: truncateExcerpt(content),
  containsSpoilers,
});

// A diary entry outlives its review; every other review activity is removed
// when the review is deleted.
export const reviewDeleteEffect = (kind: FeedActivityKind): "remove" | "detach" => {
  if (kind !== "diary_entry") return "remove";
  return "detach";
};

export const detachedReviewMetadata = () => ({
  hasReview: false,
  reviewId: null,
  excerpt: null,
  containsSpoilers: null,
});

// Review and log excerpts quote the review; a comment on a post quotes the
// comment. Editing a post updates its own excerpt but not a comment's.
export const postEditExcerptRule = (
  kind: FeedActivityKind,
  content: string,
): { updatesExcerpt: boolean; excerpt: string } => ({
  updatesExcerpt: kind !== "commented_post",
  excerpt: truncateExcerpt(content),
});
