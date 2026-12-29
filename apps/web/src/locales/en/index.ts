import { enAuth } from "./auth";
import { enCommon } from "./common";
import { enDataTransfer } from "./dataTransfer";
import { enDiary } from "./diary";
import { enFeed } from "./feed";
import { enFilms } from "./films";
import { enLanding } from "./landing";
import { enLegal } from "./legal";
import { enLists } from "./lists";
import { enMedia } from "./media";
import { enMediaArchive } from "./mediaArchive";
import { enMediaDetail } from "./mediaDetail";
import { enMediaFollowing } from "./mediaFollowing";
import { enMediaLogEditor } from "./mediaLogEditor";
import { enNav } from "./nav";
import { enOnboarding } from "./onboarding";
import { enPeople } from "./people";
import { enPreferences } from "./preferences";
import { enProfile } from "./profile";
import { enPush } from "./push";
import { enReports } from "./reports";
import { enReviews } from "./reviews";
import { enSearch } from "./search";
import { enSettings } from "./settings";
import { enThemes } from "./themes";
import { enShared } from "./shared";
import { enSocial } from "./social";
import { enStats } from "./stats";
import { enTv } from "./tv";
import { enTvArchive } from "./tvArchive";
import { enTvDetail } from "./tvDetail";
import { enTvUpNext } from "./tvUpNext";
import { enUploads } from "./uploads";
import { enWatchProviders } from "./watchProviders";
import { enInterisWrap } from "./interisWrap";
import { enInterisWrapStory } from "./interisWrapStory";

export const en = {
  common: enCommon,
  media: enMedia,
  mediaArchive: enMediaArchive,
  mediaDetail: enMediaDetail,
  mediaLogEditor: enMediaLogEditor,
  mediaFollowing: enMediaFollowing,
  watchProviders: enWatchProviders,
  nav: enNav,
  auth: enAuth,
  settings: enSettings,
  legal: enLegal,
  landing: enLanding,
  films: enFilms,
  tv: enTv,
  tvArchive: enTvArchive,
  tvDetail: enTvDetail,
  tvUpNext: enTvUpNext,
  search: enSearch,
  people: enPeople,
  onboarding: enOnboarding,
  dataTransfer: enDataTransfer,
  interisWrap: enInterisWrap,
  interisWrapStory: enInterisWrapStory,
  shared: enShared,
  themes: enThemes,
  social: enSocial,
  lists: enLists,
  reviews: enReviews,
  stats: enStats,
  preferences: enPreferences,
  profile: enProfile,
  diary: enDiary,
  feed: enFeed,
  push: enPush,
  reports: enReports,
  uploads: enUploads,
} as const;

export type EnglishCatalogue = typeof en;
