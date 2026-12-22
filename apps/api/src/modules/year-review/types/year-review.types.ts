import type {
  YearReview as YearReviewContract,
  YearReviewDepth,
  YearReviewPersona,
  YearReviewPersonaId,
  YearReviewRankedTitle,
  YearReviewSpotlightReview,
  YearReviewTitle,
  YearTotals,
} from "@interis/contracts";

export type {
  YearReviewDepth,
  YearReviewPersona,
  YearReviewPersonaId,
  YearReviewRankedTitle,
  YearReviewSpotlightReview,
  YearReviewTitle,
  YearTotals,
};

export type YearReview = YearReviewContract;

export type YearReviewOwner = {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

export type YearReviewSpotlightTitle = NonNullable<YearReview["topFilm"]>;
