import type { EnglishCatalogue } from "../en";
import type { WidenStrings } from "../types";
import { trAuth } from "./auth";
import { trCommon } from "./common";
import { trDataTransfer } from "./dataTransfer";
import { trFilms } from "./films";
import { trLanding } from "./landing";
import { trLegal } from "./legal";
import { trLists } from "./lists";
import { trMedia } from "./media";
import { trMediaArchive } from "./mediaArchive";
import { trMediaDetail } from "./mediaDetail";
import { trMediaFollowing } from "./mediaFollowing";
import { trMediaLogEditor } from "./mediaLogEditor";
import { trNav } from "./nav";
import { trOnboarding } from "./onboarding";
import { trPeople } from "./people";
import { trReviews } from "./reviews";
import { trSearch } from "./search";
import { trSettings } from "./settings";
import { trShare } from "./share";
import { trShared } from "./shared";
import { trSocial } from "./social";
import { trStats } from "./stats";
import { trTv } from "./tv";
import { trTvArchive } from "./tvArchive";
import { trTvDetail } from "./tvDetail";
import { trTvUpNext } from "./tvUpNext";
import { trWatchProviders } from "./watchProviders";
import { trYearReview } from "./yearReview";
import { trYearReviewStory } from "./yearReviewStory";

export const tr = {
  common: trCommon,
  media: trMedia,
  mediaArchive: trMediaArchive,
  mediaDetail: trMediaDetail,
  mediaLogEditor: trMediaLogEditor,
  mediaFollowing: trMediaFollowing,
  watchProviders: trWatchProviders,
  nav: trNav,
  auth: trAuth,
  settings: trSettings,
  legal: trLegal,
  landing: trLanding,
  films: trFilms,
  tv: trTv,
  tvArchive: trTvArchive,
  tvDetail: trTvDetail,
  tvUpNext: trTvUpNext,
  search: trSearch,
  people: trPeople,
  onboarding: trOnboarding,
  dataTransfer: trDataTransfer,
  yearReview: trYearReview,
  yearReviewStory: trYearReviewStory,
  share: trShare,
  shared: trShared,
  social: trSocial,
  lists: trLists,
  reviews: trReviews,
  stats: trStats,
} as const satisfies WidenStrings<EnglishCatalogue>;
