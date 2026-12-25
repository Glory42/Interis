import { z } from "zod";
import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { AppError } from "../../../commons/errors/app-error";
import { GetUserListsQuerySchema } from "../../lists/dto/lists.dto";
import { ListsReadService } from "../../lists/services/lists-read.service";
import { ListsService } from "../../lists/lists.service";
import { DiaryTagsService } from "../../media/services/diary-tags.service";
import { SocialFeedService } from "../../social/services/social-feed.service";
import { TvCurrentlyWatchingService } from "../../tv/services/tv-currently-watching.service";
import { WatchGoalsService } from "../../watch-goals/watch-goals.service";
import { ProfileShelfQuerySchema } from "../dto/users.dto";
import {
  normalizeProfileTabPage,
  type ProfileTabPage,
  type ProfileTabPageRule,
  type ProfileTabSurface,
} from "../helpers/profile-tab-page.helper";
import { UsersLikesRepository } from "../repositories/users-likes.repository";
import {
  UsersMediaInteractionsRepository,
  type MediaInteractionFlag,
} from "../repositories/users-media-interactions.repository";
import { UsersProfileRepository } from "../repositories/users-profile.repository";
import { UsersReviewsListRepository } from "../repositories/users-reviews-list.repository";
import { ProfileDiaryService } from "./profile-diary.service";
import { ProfileTop4Service } from "./profile-top4.service";
import {
  localizeLikedReviewItems,
  localizeTitledMediaItems,
} from "./profile-media-localization.service";

type TabQuery = Record<string, unknown>;
type TabContext = { userId: string; viewerId: string | null; query: TabQuery; locale: Locale };
type PagedTabContext = TabContext & { page: ProfileTabPage };
type TabRules = { app: ProfileTabPageRule; widget?: ProfileTabPageRule };

type TabDefinition =
  | { rules: null; viewerAware: boolean; load: (ctx: TabContext) => Promise<unknown> }
  | { rules: TabRules; viewerAware: boolean; load: (ctx: PagedTabContext) => Promise<unknown> };

const unpaged = <R>(load: (ctx: TabContext) => Promise<R>) => ({ rules: null, viewerAware: false, load });
const paged = <Rules extends TabRules, R>(
  rules: Rules,
  load: (ctx: PagedTabContext) => Promise<R>,
  viewerAware = false,
) => ({ rules, viewerAware, load });

const LIST_PAGE = { defaultLimit: 60, maxLimit: 100, acceptsOffset: true };
const WIDGET_COLLECTION = { defaultLimit: 50, maxLimit: 200, acceptsOffset: false };
const DIARY_PAGE = { defaultLimit: 50, maxLimit: 200, acceptsOffset: true };
const DIARY_TAGS_PAGE = { defaultLimit: 50, maxLimit: 100, acceptsOffset: false };
const RECENT_PAGE = { defaultLimit: 10, maxLimit: 20, acceptsOffset: false };
const CURRENTLY_WATCHING_PAGE = { defaultLimit: 10, maxLimit: 30, acceptsOffset: false };

const loadShelf =
  (flag: MediaInteractionFlag) =>
  async ({ userId, page, query, locale }: PagedTabContext) => {
    const { type, sort } = ProfileShelfQuerySchema.parse(query);
    const [items, counts] = await Promise.all([
      UsersMediaInteractionsRepository.getMediaByFlag(userId, flag, { type, sort, ...page }),
      UsersMediaInteractionsRepository.countMediaByFlag(userId, flag),
    ]);
    const total = type === "all" ? counts.movie + counts.tv : counts[type];
    return { items: await localizeTitledMediaItems(items, locale), total, counts };
  };

const TABS = {
  // Viewer-aware: the owner also gets each entry's private note. ?tag= filters by a Diary Tag.
  diary: paged(
    { app: DIARY_PAGE, widget: DIARY_PAGE },
    ({ userId, viewerId, page, query, locale }) =>
      ProfileDiaryService.getDiary(userId, page, {
        isOwner: viewerId === userId,
        tag: query.tag,
        locale,
      }),
    true,
  ),
  "diary-tags": paged({ app: DIARY_TAGS_PAGE }, ({ userId, page }) =>
    DiaryTagsService.topForUser(userId, page.limit),
  ),
  top4: unpaged(({ userId, locale }) => ProfileTop4Service.getTop4(userId, locale)),
  goal: unpaged(({ userId, query }) => WatchGoalsService.readForProfile(userId, query)),
  recent: paged({ app: RECENT_PAGE, widget: RECENT_PAGE }, ({ userId, page, locale }) =>
    SocialFeedService.getUserActivityFeed(userId, page.limit, locale),
  ),
  "currently-watching": paged(
    { app: CURRENTLY_WATCHING_PAGE, widget: CURRENTLY_WATCHING_PAGE },
    ({ userId, page, locale }) =>
      TvCurrentlyWatchingService.getCurrentlyWatching(userId, page.limit, locale),
  ),
  reviews: paged(
    { app: LIST_PAGE, widget: WIDGET_COLLECTION },
    async ({ userId, page, locale }) =>
      localizeTitledMediaItems(
        await UsersReviewsListRepository.getReviewsWithMovies(userId, page.limit, page.offset),
        locale,
      ),
  ),
  likes: paged({ app: LIST_PAGE, widget: WIDGET_COLLECTION }, loadShelf("liked")),
  watchlist: paged({ app: LIST_PAGE, widget: WIDGET_COLLECTION }, loadShelf("watchlisted")),
  "liked-reviews": paged({ app: LIST_PAGE }, async ({ userId, page, locale }) =>
    localizeLikedReviewItems(
      await UsersLikesRepository.getLikedReviews(userId, page.limit, page.offset),
      locale,
    ),
  ),
  "liked-lists": paged({ app: LIST_PAGE }, async ({ userId, page }) => {
    const refs = await UsersLikesRepository.getLikedListRefs(userId, page.limit, page.offset);
    if (refs.length === 0) return [];
    const summaries = await ListsReadService.getSummariesByIds(refs.map((ref) => ref.listId));
    const summaryById = new Map(summaries.map((summary) => [summary.id, summary]));
    return refs.flatMap((ref) => {
      const summary = summaryById.get(ref.listId);
      if (!summary) return [];
      const { userId: _listUserId, ...rest } = summary;
      return [{
        ...rest,
        createdAt: rest.createdAt.toISOString(),
        updatedAt: rest.updatedAt.toISOString(),
        likedAt: ref.likedAt.toISOString(),
        ownerUsername: ref.ownerUsername,
        ownerDisplayUsername: ref.ownerDisplayUsername,
      }];
    });
  }),
  // Viewer-aware: private Lists are visible to their owner only.
  lists: paged(
    { app: LIST_PAGE },
    async ({ userId, viewerId, page, query }) => {
      const parsed = GetUserListsQuerySchema.safeParse(query);
      if (!parsed.success) {
        throw new AppError(400, "VALIDATION_ERROR", "Validation failed", z.flattenError(parsed.error));
      }
      const { tmdbId, itemType } = parsed.data;
      return ListsService.getUserLists(userId, viewerId, tmdbId, itemType, page.limit, page.offset);
    },
    true,
  ),
} satisfies Record<string, TabDefinition>;

// Normalises the page up front (bad paging is a 400 before any DB work) and binds it to the loader.
const prepare = (tab: string, definition: TabDefinition, query: TabQuery, surface: ProfileTabSurface) => {
  if (definition.rules === null) {
    return { page: null, load: definition.load };
  }
  const rule = definition.rules[surface];
  if (!rule) {
    throw new Error(`Profile tab "${tab}" is not served on the ${surface} surface`);
  }
  const page = normalizeProfileTabPage(query, rule, surface);
  const load = definition.load;
  return { page, load: (ctx: TabContext) => load({ ...ctx, page }) };
};

export type ProfileTab = keyof typeof TABS;
export type WidgetProfileTab = {
  [T in ProfileTab]: (typeof TABS)[T]["rules"] extends { widget: ProfileTabPageRule } | null ? T : never;
}[ProfileTab];
export type ProfileTabData<T extends ProfileTab> = Awaited<ReturnType<(typeof TABS)[T]["load"]>>;

export type ProfileTabRead<T extends ProfileTab> = {
  ownerId: string;
  page: ProfileTabPage | null;
  // True when the data depends on who is looking, so it must not be served to anyone else.
  viewerSpecific: boolean;
  data: ProfileTabData<T>;
};

export type ProfileTabReadOptions = {
  surface?: ProfileTabSurface;
  locale?: Locale;
  // Called only for tabs whose visibility depends on the viewer.
  resolveViewerId?: () => Promise<string | null>;
};

// One read path for every tab of a Profile: username lookup, paging, visibility.
export class ProfileTabsService {
  static async read<T extends ProfileTab>(
    username: string,
    tab: T,
    query: TabQuery,
    { surface = "app", locale = DEFAULT_LOCALE, resolveViewerId }: ProfileTabReadOptions = {},
  ): Promise<ProfileTabRead<T> | null> {
    const definition: TabDefinition = TABS[tab];
    const { page, load } = prepare(tab, definition, query, surface);

    const [userId, viewerId] = await Promise.all([
      UsersProfileRepository.findUserIdByUsername(username),
      definition.viewerAware && resolveViewerId ? resolveViewerId() : null,
    ]);
    if (!userId) {
      return null;
    }

    const data = await load({ userId, viewerId, query, locale });

    return {
      ownerId: userId,
      page,
      viewerSpecific: Boolean(definition.viewerAware) && viewerId === userId,
      data: data as ProfileTabData<T>,
    };
  }
}
