import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "../../../infrastructure/database/db";
import { listEntries, lists } from "../../lists/lists.entity";
import { films } from "../../films/films.entity";
import { tvSeries } from "../../tv/tv.entity";

export class PublicRepository {
  static async findPublicListsByUser(userId: string, limit: number) {
    return db
      .select({
        id: lists.id,
        title: lists.title,
        description: lists.description,
        isRanked: lists.isRanked,
        createdAt: lists.createdAt,
        updatedAt: lists.updatedAt,
      })
      .from(lists)
      .where(and(eq(lists.userId, userId), eq(lists.isPublic, true)))
      .orderBy(desc(lists.updatedAt), desc(lists.createdAt))
      .limit(limit);
  }

  static async findListEntriesByListIds(listIds: string[]) {
    if (listIds.length === 0) {
      return [];
    }

    return db
      .select({
        listId: listEntries.listId,
        position: listEntries.position,
        note: listEntries.note,
        itemType: listEntries.itemType,
        movieTmdbId: films.tmdbId,
        movieTitle: films.title,
        moviePosterPath: films.posterPath,
        movieReleaseYear: films.releaseYear,
        serialTmdbId: tvSeries.tmdbId,
        serialTitle: tvSeries.title,
        serialPosterPath: tvSeries.posterPath,
        serialReleaseYear: tvSeries.firstAirYear,
      })
      .from(listEntries)
      .leftJoin(films, eq(films.id, listEntries.movieId))
      .leftJoin(tvSeries, eq(tvSeries.id, listEntries.tvSeriesId))
      .where(inArray(listEntries.listId, listIds))
      .orderBy(asc(listEntries.listId), asc(listEntries.position), asc(listEntries.createdAt));
  }
}
