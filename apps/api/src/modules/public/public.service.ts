import { UsersService } from "../users/users.service";
import { UsersMediaInteractionsRepository } from "../users/repositories/users-media-interactions.repository";
import type { WidgetProfileTab } from "../users/services/profile-tabs.service";
import { SocialFeedService } from "../social/services/social-feed.service";
import { PublicRepository } from "./repositories/public.repository";

import type {
  PublicProfileResponse,
  PublicList,
  PublicListEntry,
} from "./dto/public.dto";
import { TvProgressService } from "../tv/services/tv-progress.service";
import { TvService } from "../tv/tv.service";
import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  loadMediaOverlays,
  localizeTitleValue,
} from "../media/helpers/media-nested-localization.helper";

type WidgetQuery = Record<string, unknown>;

export class PublicService {
  // Widget reads of a Profile tab: the same data and paging rules as the in-app Profile.
  static async readTab<T extends WidgetProfileTab>(
    username: string,
    tab: T,
    query: WidgetQuery,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const read = await UsersService.readProfileTab(username, tab, query, {
      surface: "widget",
      locale,
    });
    return read ? read.data : null;
  }

  static async getProfile(username: string): Promise<PublicProfileResponse | null> {
    const profile = await UsersService.findByUsername(username);
    if (!profile) {
      return null;
    }

    const stats = await UsersService.getStats(profile.id);

    return {
      username: profile.username,
      displayUsername: profile.displayUsername,
      name: profile.name,
      avatarUrl: profile.avatarUrl,
      bio: profile.bio,
      location: profile.location,
      favoriteGenres: profile.favoriteGenres ?? [],
      themeId: profile.themeId,
      createdAt: profile.createdAt,
      stats,
    };
  }

  // The profile overview's newest `limit` rows, days in the viewer's time zone.
  static getRecentActivityGroupedByUserId(
    userId: string,
    limit: number,
    timeZone: string,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    return SocialFeedService.getActorGroupedFeed(userId, limit, timeZone, locale);
  }

  static async getActivity(
    username: string,
    limit = 30,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const userId = await UsersService.findUserIdByUsername(username);
    if (!userId) {
      return null;
    }

    return SocialFeedService.getUserActivityFeed(userId, limit, locale);
  }

  static async getWatchedMovies(
    username: string,
    limit = 50,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const userId = await UsersService.findUserIdByUsername(username);
    if (!userId) {
      return null;
    }

    const rows = await UsersMediaInteractionsRepository.getWatchedMovies(userId, limit);
    const overlays = await loadMediaOverlays(
      locale,
      rows.map((row) => ({ mediaType: "movie" as const, tmdbId: row.tmdbId })),
    );
    return rows.map((row) => {
      const localized = localizeTitleValue({
        locale,
        overlays,
        mediaType: "movie",
        tmdbId: row.tmdbId,
        title: row.title,
      });
      return {
        ...row,
        title: localized.title ?? row.title,
        translationFallback: localized.translationFallback,
      };
    });
  }

  static async getSerialsWatched(
    username: string,
    limit = 50,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const userId = await UsersService.findUserIdByUsername(username);
    if (!userId) {
      return null;
    }

    const watched = (await TvService.getWatchedSeries(userId, limit)).slice(0, limit);
    const overlays = await loadMediaOverlays(
      locale,
      watched.map((row) => ({ mediaType: "tv" as const, tmdbId: row.tmdbId })),
    );
    return watched.map((row) => {
      const localized = localizeTitleValue({
        locale,
        overlays,
        mediaType: "tv",
        tmdbId: row.tmdbId,
        title: row.title,
      });
      return {
        ...row,
        title: localized.title ?? row.title,
        translationFallback: localized.translationFallback,
      };
    });
  }

  // The widget's likes and watchlist are the newest page of the shelf, without its totals.
  static async getShelfItems(
    username: string,
    tab: "likes" | "watchlist",
    limit: unknown,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const shelf = await PublicService.readTab(username, tab, { limit }, locale);
    return shelf ? shelf.items : null;
  }

  static async getLists(
    username: string,
    limit = 20,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<PublicList[] | null> {
    const userId = await UsersService.findUserIdByUsername(username);
    if (!userId) {
      return null;
    }

    const listRows = await PublicRepository.findPublicListsByUser(userId, limit);

    if (listRows.length === 0) {
      return [];
    }

    const listIds = listRows.map((listRow) => listRow.id);

    const entryRows = await PublicRepository.findListEntriesByListIds(listIds);
    const overlays = await loadMediaOverlays(
      locale,
      entryRows.map((entryRow) => {
        const isSerial = entryRow.itemType === "serial";
        return {
          mediaType: isSerial ? ("tv" as const) : ("movie" as const),
          tmdbId: isSerial ? entryRow.serialTmdbId : entryRow.movieTmdbId,
        };
      }),
    );

    const entriesByListId = new Map<string, PublicListEntry[]>();

    for (const entryRow of entryRows) {
      const isSerial = entryRow.itemType === "serial";
      const tmdbId = isSerial ? entryRow.serialTmdbId : entryRow.movieTmdbId;
      const title = isSerial ? entryRow.serialTitle : entryRow.movieTitle;
      if (tmdbId === null || title === null) continue;
      const localized = localizeTitleValue({
        locale,
        overlays,
        mediaType: isSerial ? "tv" : "movie",
        tmdbId,
        title,
      });

      const existingEntries = entriesByListId.get(entryRow.listId) ?? [];
      existingEntries.push({
        position: entryRow.position,
        note: entryRow.note,
        itemType: isSerial ? "serial" : "movie",
        tmdbId,
        title: localized.title ?? title,
        posterPath: isSerial ? entryRow.serialPosterPath : entryRow.moviePosterPath,
        releaseYear: isSerial ? entryRow.serialReleaseYear : entryRow.movieReleaseYear,
        translationFallback: localized.translationFallback,
      });

      entriesByListId.set(entryRow.listId, existingEntries);
    }

    return listRows.map((listRow) => {
      const items = entriesByListId.get(listRow.id) ?? [];

      return {
        id: listRow.id,
        title: listRow.title,
        description: listRow.description,
        isRanked: listRow.isRanked,
        createdAt: listRow.createdAt,
        updatedAt: listRow.updatedAt,
        itemCount: items.length,
        items,
      };
    });
  }

  static async getSerialProgress(
    username: string,
    tmdbId: number,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const userId = await UsersService.findUserIdByUsername(username);
    if (!userId) return null;

    return TvProgressService.getProgress(tmdbId, userId, locale);
  }
}
