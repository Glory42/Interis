import type {
  InterisWrap as InterisWrapContract,
  InterisWrapDepth,
  InterisWrapPersona,
  InterisWrapPersonaId,
  InterisWrapRankedTitle,
  InterisWrapSpotlightReview,
  InterisWrapTitle,
  YearTotals,
} from "@interis/contracts";

export type {
  InterisWrapDepth,
  InterisWrapPersona,
  InterisWrapPersonaId,
  InterisWrapRankedTitle,
  InterisWrapSpotlightReview,
  InterisWrapTitle,
  YearTotals,
};

export type InterisWrap = InterisWrapContract;

export type InterisWrapOwner = {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};
