import { describe, expect, it } from "bun:test";
import {
  ACTIVITY_EXCERPT_LENGTH,
  FEED_ACTIVITY_KINDS,
  detachedReviewMetadata,
  isCommentKind,
  isReviewTextKind,
  liveReviewFields,
  patchFeedEngagement,
  postEditExcerptRule,
  reviewDeleteEffect,
  reviewEditRule,
  truncateExcerpt,
} from "@interis/core";

describe("feed rules", () => {
  it("lists every feed activity kind once", () => {
    expect(new Set(FEED_ACTIVITY_KINDS).size).toBe(FEED_ACTIVITY_KINDS.length);
    expect(FEED_ACTIVITY_KINDS).toContain("created_list");
    expect(FEED_ACTIVITY_KINDS).toContain("liked_comment");
    expect(FEED_ACTIVITY_KINDS).toContain("commented_post");
  });

  it("classifies review text and comment kinds consistently", () => {
    expect(FEED_ACTIVITY_KINDS.filter(isReviewTextKind)).toEqual([
      "diary_entry",
      "review",
      "liked_review",
    ]);
    expect(FEED_ACTIVITY_KINDS.filter(isCommentKind)).toEqual(["commented", "commented_post"]);
  });

  it("truncates excerpts at the activity excerpt length by default", () => {
    expect(truncateExcerpt("short")).toBe("short");
    expect(truncateExcerpt("x".repeat(ACTIVITY_EXCERPT_LENGTH + 10))).toHaveLength(ACTIVITY_EXCERPT_LENGTH);
    expect(truncateExcerpt("abcdefghij", 4)).toBe("abcd");
  });

  it("projects live review fields from the current review or its absence", () => {
    expect(liveReviewFields(null)).toEqual({
      hasReview: false,
      reviewId: null,
      containsSpoilers: null,
      excerpt: null,
    });
    expect(
      liveReviewFields({
        id: "r1",
        content: "x".repeat(ACTIVITY_EXCERPT_LENGTH + 5),
        containsSpoilers: true,
      }),
    ).toEqual({
      hasReview: true,
      reviewId: "r1",
      containsSpoilers: true,
      excerpt: "x".repeat(ACTIVITY_EXCERPT_LENGTH),
    });
  });

  it("patches engagement without mutating the original and never goes negative", () => {
    const base = { likeCount: 2, commentCount: 1, viewerHasLiked: false };
    expect(patchFeedEngagement(base, "liked")).toEqual({ likeCount: 3, commentCount: 1, viewerHasLiked: true });
    expect(patchFeedEngagement(base, "liked")).not.toBe(base);
    expect(patchFeedEngagement(base, "liked")).toEqual({ likeCount: 3, commentCount: 1, viewerHasLiked: true });
    const liked = { ...base, viewerHasLiked: true };
    expect(patchFeedEngagement(liked, "liked")).toBe(liked);
    expect(patchFeedEngagement(liked, "unliked")).toEqual({ likeCount: 1, commentCount: 1, viewerHasLiked: false });
    expect(patchFeedEngagement({ ...base, likeCount: 0, viewerHasLiked: true }, "unliked")).toMatchObject({
      likeCount: 0,
      viewerHasLiked: false,
    });
    expect(patchFeedEngagement(base, "unliked")).toBe(base);
    expect(patchFeedEngagement(base, "comment-added").commentCount).toBe(2);
    expect(patchFeedEngagement(base, "comment-removed").commentCount).toBe(0);
    expect(patchFeedEngagement({ ...base, commentCount: 0 }, "comment-removed").commentCount).toBe(0);
  });

  it("applies review edit rules only to kinds that quote review text", () => {
    expect(reviewEditRule("review", "new text", true)).toEqual({
      updatesExcerpt: true,
      excerpt: "new text",
      containsSpoilers: true,
    });
    expect(reviewEditRule("liked_review", "new text", false).updatesExcerpt).toBe(true);
    expect(reviewEditRule("liked_movie", "new text", false).updatesExcerpt).toBe(false);
  });

  it("detaches a deleted review only from a diary entry", () => {
    expect(reviewDeleteEffect("diary_entry")).toBe("detach");
    expect(reviewDeleteEffect("review")).toBe("remove");
    expect(reviewDeleteEffect("liked_review")).toBe("remove");
    expect(detachedReviewMetadata()).toEqual({
      hasReview: false,
      reviewId: null,
      excerpt: null,
      containsSpoilers: null,
    });
  });

  it("updates post excerpts except for comments on the post", () => {
    expect(postEditExcerptRule("post", "edited post")).toEqual({ updatesExcerpt: true, excerpt: "edited post" });
    expect(postEditExcerptRule("liked_post", "edited post").updatesExcerpt).toBe(true);
    expect(postEditExcerptRule("commented_post", "comment text")).toEqual({
      updatesExcerpt: false,
      excerpt: "comment text",
    });
  });
});
