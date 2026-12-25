import type { MyTitleReviewsQuery, ReviewMediaType } from "@/features/reviews/api";
import { localizedKey } from "@/features/locale/query-key";

export const reviewKeys = {
  detail: (username: string, reviewId: string) =>
    localizedKey("reviews", "detail", username, reviewId),
  // Prefix-only variant - used to filter/match every cached review-detail
  // query regardless of username, e.g. when patching by reviewId alone.
  detailRoot: () => localizedKey("reviews", "detail"),
  comments: (mediaType: ReviewMediaType, reviewId: string) =>
    localizedKey("reviews", "comments", mediaType, reviewId),
  mineForTitle: (query: MyTitleReviewsQuery) =>
    localizedKey("reviews", "mine", query),
};

// Every cached detail query of one review, whichever profile URL it was opened under.
export const reviewDetailFilter = (reviewId: string) =>
  ({
    queryKey: reviewKeys.detailRoot(),
    exact: false,
    predicate: (query: { queryKey: readonly unknown[] }) => {
      const [scope, , kind, , candidateReviewId] = query.queryKey;
      return scope === "reviews" && kind === "detail" && candidateReviewId === reviewId;
    },
  }) as const;
