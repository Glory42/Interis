import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  loadMediaOverlays,
  localizeTitleValue,
} from "../../media/helpers/media-nested-localization.helper";
import { FilmsCacheService } from "../../films/services/films-cache.service";
import { TvCacheService } from "../../tv/services/tv-cache.service";
import { ListsReadRepository } from "../repositories/lists-read.repository";
import { ListsWriteRepository } from "../repositories/lists-write.repository";
import { ListCollaboratorsRepository } from "../repositories/list-collaborators.repository";
import { ListAccessService } from "./list-access.service";

type ListItemRow = Awaited<ReturnType<typeof ListsReadRepository.getListItems>>[number];

const addedByOf = (row: ListItemRow) =>
  row.addedByUserId && row.addedByUsername ? { userId: row.addedByUserId, username: row.addedByUsername } : null;

export class ListsReadService {
  static async getUserLists(
    userId: string,
    publicOnly: boolean,
    checkTmdbId?: number,
    checkItemType?: string,
    limit?: number,
    offset?: number,
  ) {
    // Item-check mode (AddToListDialog) needs the complete set of the
    // user's lists to render correct membership checkmarks — pagination
    // only applies to the plain "browse my lists" mode.
    const isItemCheckMode = checkTmdbId !== undefined && checkItemType !== undefined;
    const listRows = await ListsReadRepository.findByUserId(
      userId,
      publicOnly,
      isItemCheckMode ? undefined : limit,
      isItemCheckMode ? undefined : offset,
    );

    if (listRows.length === 0) {
      return [];
    }

    const summaries = await ListsReadService.getSummariesByIds(listRows.map((l) => l.id));
    const summaryById = new Map(summaries.map((summary) => [summary.id, summary]));

    // Build a map of listId → entryId if checking for a specific item
    let itemInListsMap = new Map<string, string>();
    if (checkTmdbId !== undefined && checkItemType !== undefined) {
      let movieId: number | null = null;
      let tvSeriesId: number | null = null;

      if (checkItemType === "movie") {
        const movie = await FilmsCacheService.findCached(checkTmdbId);
        movieId = movie?.id ?? null;
      } else if (checkItemType === "serial") {
        const serial = await TvCacheService.findCached(checkTmdbId);
        tvSeriesId = serial?.id ?? null;
      }

      if (movieId !== null || tvSeriesId !== null) {
        const entries = await ListsReadRepository.checkItemInListsForUser(
          userId,
          movieId,
          tvSeriesId,
        );
        itemInListsMap = new Map(entries.map((e) => [e.listId, e.entryId]));
      }
    }

    return listRows.flatMap((ref) => {
      const summary = summaryById.get(ref.id);
      if (!summary) return [];
      return [{
        ...summary,
        ownerUsername: ref.ownerUsername,
        // "collaborator" marks a shared List on a collaborator's profile.
        role: ref.userId === userId ? ("owner" as const) : ("collaborator" as const),
        containsItem:
          checkTmdbId !== undefined && checkItemType !== undefined
            ? itemInListsMap.has(ref.id)
            : undefined,
        entryId:
          checkTmdbId !== undefined && checkItemType !== undefined
            ? (itemInListsMap.get(ref.id) ?? null)
            : undefined,
      }];
    });
  }

  static async getSummariesByIds(listIds: string[]) {
    return ListsReadRepository.findSummariesByIds(listIds);
  }

  static async getListDetail(
    listId: string,
    viewerUserId: string | null,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const access = await ListAccessService.resolveVisible(listId, viewerUserId);
    if (!access) {
      return null;
    }
    const { list, role } = access;

    const [itemRows, likeCount, likedByViewer, collaboratorRows, ownerUsername] = await Promise.all([
      ListsReadRepository.getListItems(listId, list.userId),
      ListsWriteRepository.getListLikeCount(listId),
      viewerUserId ? ListsWriteRepository.hasUserLikedList(viewerUserId, listId) : Promise.resolve(false),
      ListCollaboratorsRepository.listForList(listId),
      ListsReadRepository.findOwnerUsername(list.userId),
    ]);

    // Pending invites are the owner's and the invitee's business only.
    const collaborators = collaboratorRows
      .filter((c) => c.status === "accepted" || role === "owner" || c.userId === viewerUserId)
      .map(({ createdAt: _createdAt, ...c }) => c);

    const rawItems = itemRows.map((row) => {
      if (row.itemType === "movie") {
        return {
          id: row.id,
          position: row.position,
          itemType: row.itemType,
          note: row.note,
          addedBy: addedByOf(row),
          tmdbId: row.movieTmdbId,
          title: row.movieTitle,
          posterPath: row.moviePosterPath,
          releaseYear: row.movieReleaseYear,
          ownerRating: row.movieOwnerRating ?? null,
          credit: row.movieDirector ?? null,
        };
      }

      return {
        id: row.id,
        position: row.position,
        itemType: row.itemType,
        note: row.note,
        addedBy: addedByOf(row),
        tmdbId: row.serialTmdbId,
        title: row.serialTitle,
        posterPath: row.serialPosterPath,
        releaseYear: row.serialFirstAirYear,
        ownerRating: row.serialOwnerRating ?? null,
        credit: row.serialCreator ?? null,
      };
    });
    const overlays = await loadMediaOverlays(
      locale,
      rawItems.map((item) => ({
        mediaType: item.itemType === "movie" ? "movie" : "tv",
        tmdbId: item.tmdbId,
      })),
    );
    const items = rawItems.map((item) => {
      const localized = localizeTitleValue({
        locale,
        overlays,
        mediaType: item.itemType === "movie" ? "movie" : "tv",
        tmdbId: item.tmdbId,
        title: item.title,
      });
      return {
        ...item,
        title: localized.title,
        translationFallback: localized.translationFallback,
      };
    });

    return {
      id: list.id,
      userId: list.userId,
      ownerUsername,
      title: list.title,
      description: list.description,
      isRanked: list.isRanked,
      isPublic: list.isPublic,
      derivedType: list.derivedType,
      createdAt: list.createdAt,
      updatedAt: list.updatedAt,
      items,
      itemCount: items.length,
      likeCount,
      likedByViewer,
      viewerRole: role,
      collaborators,
    };
  }

  static async listAllForAdmin(filters: { userId?: string }, limit: number, offset: number) {
    return ListsReadRepository.listAllForAdmin(filters, limit, offset);
  }
}
