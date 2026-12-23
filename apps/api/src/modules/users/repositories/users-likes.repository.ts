import { desc, eq, inArray } from "drizzle-orm";
import { db } from "../../../infrastructure/database/db";
import { applyOptionalPagination } from "../../../commons/helpers/db-pagination.helper";
import { user } from "../../../infrastructure/database/auth.entity";
import { films } from "../../films/films.entity";
import { tvSeries } from "../../tv/tv.entity";
import { reviews, reviewLikes } from "../../reviews/reviews.entity";
import { lists, listLikes } from "../../lists/lists.entity";

export class UsersLikesRepository {
  static async getLikedReviews(userId: string, limit?: number, offset?: number) {
    const baseQuery = db
      .select({
        id: reviews.id,
        content: reviews.content,
        containsSpoilers: reviews.containsSpoilers,
        createdAt: reviews.createdAt,
        likedAt: reviewLikes.createdAt,
        mediaType: reviews.mediaType,
        mediaSourceId: reviews.mediaSourceId,
        movieId: reviews.movieId,
        reviewerUserId: reviews.userId,
        reviewerUsername: user.username,
        reviewerDisplayUsername: user.displayUsername,
        movieTitle: films.title,
        moviePosterPath: films.posterPath,
        movieTmdbId: films.tmdbId,
        movieReleaseYear: films.releaseYear,
      })
      .from(reviewLikes)
      .innerJoin(reviews, eq(reviewLikes.reviewId, reviews.id))
      .innerJoin(user, eq(reviews.userId, user.id))
      .leftJoin(films, eq(reviews.movieId, films.id))
      .where(eq(reviewLikes.userId, userId))
      .orderBy(desc(reviewLikes.createdAt))
      .$dynamic();

    const rows = await applyOptionalPagination(baseQuery, limit, offset);

    // Season/episode reviews store "{tmdbId}:{season}[:{episode}]"; all tv rows surface as the series.
    const seriesTmdbIdOf = (row: (typeof rows)[number]) => {
      if (row.mediaType === "movie") return null;
      const tmdbId = Number(row.mediaSourceId.split(":")[0]);
      return Number.isInteger(tmdbId) && tmdbId > 0 ? tmdbId : null;
    };

    const seriesTmdbIds = [
      ...new Set(rows.map(seriesTmdbIdOf).filter((id): id is number => id !== null)),
    ];
    const seriesRows = seriesTmdbIds.length
      ? await db
          .select({
            tmdbId: tvSeries.tmdbId,
            title: tvSeries.title,
            posterPath: tvSeries.posterPath,
            releaseYear: tvSeries.firstAirYear,
          })
          .from(tvSeries)
          .where(inArray(tvSeries.tmdbId, seriesTmdbIds))
      : [];
    const seriesByTmdbId = new Map(seriesRows.map((row) => [row.tmdbId, row]));

    return rows.map((row) => {
      const seriesTmdbId = seriesTmdbIdOf(row);
      const series = seriesTmdbId !== null ? seriesByTmdbId.get(seriesTmdbId) : undefined;
      const isMovie = row.mediaType === "movie";

      return {
        id: row.id,
        content: row.content,
        containsSpoilers: row.containsSpoilers,
        createdAt: row.createdAt.toISOString(),
        likedAt: row.likedAt.toISOString(),
        mediaType: (isMovie ? "movie" : "tv"),
        mediaSourceId: row.mediaSourceId,
        reviewerUsername: row.reviewerUsername,
        reviewerDisplayUsername: row.reviewerDisplayUsername,
        mediaTitle: (isMovie ? row.movieTitle : series?.title) ?? null,
        mediaPosterPath: (isMovie ? row.moviePosterPath : series?.posterPath) ?? null,
        mediaTmdbId: (isMovie ? row.movieTmdbId : seriesTmdbId) ?? null,
        mediaReleaseYear: (isMovie ? row.movieReleaseYear : series?.releaseYear) ?? null,
      };
    });
  }

  static async getLikedListRefs(userId: string, limit?: number, offset?: number) {
    const baseQuery = db
      .select({
        listId: listLikes.listId,
        likedAt: listLikes.createdAt,
        ownerUsername: user.username,
        ownerDisplayUsername: user.displayUsername,
      })
      .from(listLikes)
      .innerJoin(lists, eq(listLikes.listId, lists.id))
      .innerJoin(user, eq(lists.userId, user.id))
      .where(eq(listLikes.userId, userId))
      .orderBy(desc(listLikes.createdAt))
      .$dynamic();

    return applyOptionalPagination(baseQuery, limit, offset);
  }
}
