import { and, eq, sql } from "drizzle-orm";
export { UsersReviewsListRepository } from "./users-reviews-list.repository";
import { db } from "../../../infrastructure/database/db";
import { user } from "../../../infrastructure/database/auth.entity";
import { diaryEntries } from "../../diary/diary.entity";
import { comments, reviewLikes, reviews } from "../../reviews/reviews.entity";
import { seriesDiaryEntries, seriesInteractions, seriesSeasonInteractions, seriesEpisodeInteractions, tvSeries } from "../../tv/tv.entity";
import { films } from "../../films/films.entity";
import { filmInteractions } from "../../interactions/interactions.entity";
import { profiles } from "../users.entity";
import {
  TV_EPISODE_REVIEW_TYPE,
  TV_SEASON_REVIEW_TYPE,
} from "../../reviews/constants/review-media-type.constant";

type ReviewAuthorRow = {
  authorId: string;
  authorUsername: string;
  authorDisplayUsername: string | null;
  authorAvatarUrl: string | null;
};

const buildAuthorFromRow = (row: ReviewAuthorRow) => ({
  id: row.authorId,
  username: row.authorUsername,
  displayUsername: row.authorDisplayUsername,
  avatarUrl: row.authorAvatarUrl,
});

// The log a review was written with, so its author can edit both together.
const logSelection = <T extends typeof diaryEntries | typeof seriesDiaryEntries>(table: T) => ({
  id: table.id,
  watchedDate: table.watchedDate,
  rating: table.rating,
  rewatch: table.rewatch,
});

const buildEngagementSummary = (
  likeRow: Array<{ count: number }>,
  commentRow: Array<{ count: number }>,
  viewerLikeRow: unknown[],
  viewerUserId?: string | null,
) => ({
  likeCount: likeRow[0]?.count ?? 0,
  commentCount: commentRow[0]?.count ?? 0,
  viewerHasLiked: viewerUserId ? viewerLikeRow.length > 0 : null,
});

export class UsersReviewsRepository {
  static async getReviewDetailByUsername(
    username: string,
    reviewId: string,
    viewerUserId?: string | null,
  ) {
    const [reviewRow] = await db
      .select({
        id: reviews.id,
        content: reviews.content,
        containsSpoilers: reviews.containsSpoilers,
        createdAt: reviews.createdAt,
        updatedAt: reviews.updatedAt,
        diaryEntryId: reviews.diaryEntryId,
        serialDiaryEntryId: reviews.serialDiaryEntryId,
        mediaType: reviews.mediaType,
        mediaSourceId: reviews.mediaSourceId,
        movieId: reviews.movieId,
        authorId: user.id,
        authorUsername: user.username,
        authorDisplayUsername: user.displayUsername,
        authorAvatarUrl: profiles.avatarUrl,
      })
      .from(reviews)
      .innerJoin(user, eq(reviews.userId, user.id))
      .leftJoin(profiles, eq(profiles.userId, user.id))
      .where(and(eq(user.username, username), eq(reviews.id, reviewId)))
      .limit(1);

    if (!reviewRow) {
      return null;
    }

    const [likeRow, commentRow, viewerLikeRow] = await Promise.all([
      db
        .select({ count: sql<number>`count(*)::int`.as("count") })
        .from(reviewLikes)
        .where(eq(reviewLikes.reviewId, reviewId))
        .limit(1),
      db
        .select({ count: sql<number>`count(*)::int`.as("count") })
        .from(comments)
        .where(eq(comments.reviewId, reviewId))
        .limit(1),
      viewerUserId
        ? db
            .select({ reviewId: reviewLikes.reviewId })
            .from(reviewLikes)
            .where(
              and(
                eq(reviewLikes.userId, viewerUserId),
                eq(reviewLikes.reviewId, reviewId),
              ),
            )
            .limit(1)
        : Promise.resolve([]),
    ]);

    if (reviewRow.mediaType === "movie") {
      const [movieRow, diaryRow, interactionRow] = await Promise.all([
        reviewRow.movieId !== null
          ? db
              .select({
                tmdbId: films.tmdbId,
                title: films.title,
                posterPath: films.posterPath,
                releaseYear: films.releaseYear,
                genres: films.genres,
                director: films.director,
              })
              .from(films)
              .where(eq(films.id, reviewRow.movieId))
              .limit(1)
          : Promise.resolve([]),
        reviewRow.diaryEntryId
          ? db
              .select(logSelection(diaryEntries))
              .from(diaryEntries)
              .where(eq(diaryEntries.id, reviewRow.diaryEntryId))
              .limit(1)
          : Promise.resolve([]),
        reviewRow.movieId !== null
          ? db
              .select({ liked: filmInteractions.liked })
              .from(filmInteractions)
              .where(and(eq(filmInteractions.userId, reviewRow.authorId), eq(filmInteractions.movieId, reviewRow.movieId)))
              .limit(1)
          : Promise.resolve([]),
      ]);

      const tmdbId = movieRow[0]?.tmdbId ?? Number(reviewRow.mediaSourceId);

      if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
        return null;
      }

      const log = diaryRow[0] ?? null;

      return {
        id: reviewRow.id,
        mediaType: "movie" as const,
        content: reviewRow.content,
        containsSpoilers: reviewRow.containsSpoilers,
        createdAt: reviewRow.createdAt,
        updatedAt: reviewRow.updatedAt,
        rating: log?.rating ?? null,
        liked: interactionRow[0]?.liked ?? false,
        log,
        author: buildAuthorFromRow(reviewRow),
        media: {
          tmdbId,
          title: movieRow[0]?.title ?? "Unknown movie",
          posterPath: movieRow[0]?.posterPath ?? null,
          releaseYear: movieRow[0]?.releaseYear ?? null,
          genres: movieRow[0]?.genres ?? [],
          director: movieRow[0]?.director ?? null,
          creator: null,
        },
        engagement: buildEngagementSummary(likeRow, commentRow, viewerLikeRow, viewerUserId),
      };
    }

    if (reviewRow.mediaType === "tv") {
      const tmdbId = Number(reviewRow.mediaSourceId);

      if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
        return null;
      }

      const [seriesRow, serialDiaryRow, interactionRow] = await Promise.all([
        db
          .select({
            tmdbId: tvSeries.tmdbId,
            title: tvSeries.title,
            posterPath: tvSeries.posterPath,
            releaseYear: tvSeries.firstAirYear,
            genres: tvSeries.genres,
            creator: tvSeries.creator,
          })
          .from(tvSeries)
          .where(eq(tvSeries.tmdbId, tmdbId))
          .limit(1),
        reviewRow.serialDiaryEntryId
          ? db
              .select(logSelection(seriesDiaryEntries))
              .from(seriesDiaryEntries)
              .where(eq(seriesDiaryEntries.id, reviewRow.serialDiaryEntryId))
              .limit(1)
          : Promise.resolve([]),
        db
          .select({ liked: seriesInteractions.liked })
          .from(seriesInteractions)
          .innerJoin(tvSeries, eq(seriesInteractions.seriesId, tvSeries.id))
          .where(and(eq(seriesInteractions.userId, reviewRow.authorId), eq(tvSeries.tmdbId, tmdbId)))
          .limit(1),
      ]);

      const log = serialDiaryRow[0] ?? null;

      return {
        id: reviewRow.id,
        mediaType: "tv" as const,
        content: reviewRow.content,
        containsSpoilers: reviewRow.containsSpoilers,
        createdAt: reviewRow.createdAt,
        updatedAt: reviewRow.updatedAt,
        rating: log?.rating ?? null,
        liked: interactionRow[0]?.liked ?? false,
        log,
        author: buildAuthorFromRow(reviewRow),
        media: {
          tmdbId,
          title: seriesRow[0]?.title ?? "Unknown series",
          posterPath: seriesRow[0]?.posterPath ?? null,
          releaseYear: seriesRow[0]?.releaseYear ?? null,
          genres: seriesRow[0]?.genres ?? [],
          director: null,
          creator: seriesRow[0]?.creator ?? null,
        },
        engagement: buildEngagementSummary(likeRow, commentRow, viewerLikeRow, viewerUserId),
      };
    }

    if (reviewRow.mediaType === TV_SEASON_REVIEW_TYPE || reviewRow.mediaType === TV_EPISODE_REVIEW_TYPE) {
      const parts = reviewRow.mediaSourceId.split(":");
      const seriesTmdbId = Number(parts[0]);
      const seasonNumber = Number(parts[1]);
      const episodeNumber = reviewRow.mediaType === TV_EPISODE_REVIEW_TYPE ? Number(parts[2]) : null;

      if (!Number.isInteger(seriesTmdbId) || seriesTmdbId <= 0) {
        return null;
      }

      const [seriesRow, interactionRow] = await Promise.all([
        db
          .select({
            id: tvSeries.id,
            tmdbId: tvSeries.tmdbId,
            title: tvSeries.title,
            posterPath: tvSeries.posterPath,
            releaseYear: tvSeries.firstAirYear,
            genres: tvSeries.genres,
            creator: tvSeries.creator,
          })
          .from(tvSeries)
          .where(eq(tvSeries.tmdbId, seriesTmdbId))
          .limit(1),
        episodeNumber !== null
          ? db
              .select({ rating: seriesEpisodeInteractions.rating, liked: seriesEpisodeInteractions.liked })
              .from(seriesEpisodeInteractions)
              .innerJoin(tvSeries, eq(seriesEpisodeInteractions.seriesId, tvSeries.id))
              .where(
                and(
                  eq(seriesEpisodeInteractions.userId, reviewRow.authorId),
                  eq(tvSeries.tmdbId, seriesTmdbId),
                  eq(seriesEpisodeInteractions.seasonNumber, seasonNumber),
                  eq(seriesEpisodeInteractions.episodeNumber, episodeNumber),
                ),
              )
              .limit(1)
          : db
              .select({ rating: seriesSeasonInteractions.rating, liked: seriesSeasonInteractions.liked })
              .from(seriesSeasonInteractions)
              .innerJoin(tvSeries, eq(seriesSeasonInteractions.seriesId, tvSeries.id))
              .where(
                and(
                  eq(seriesSeasonInteractions.userId, reviewRow.authorId),
                  eq(tvSeries.tmdbId, seriesTmdbId),
                  eq(seriesSeasonInteractions.seasonNumber, seasonNumber),
                ),
              )
              .limit(1),
      ]);

      const seriesLabel = episodeNumber !== null
        ? `S${seasonNumber}E${episodeNumber}`
        : `Season ${seasonNumber}`;
      const seriesData = seriesRow[0];

      return {
        id: reviewRow.id,
        mediaType: "tv" as const,
        content: reviewRow.content,
        containsSpoilers: reviewRow.containsSpoilers,
        createdAt: reviewRow.createdAt,
        updatedAt: reviewRow.updatedAt,
        rating: interactionRow[0]?.rating ?? null,
        liked: interactionRow[0]?.liked ?? false,
        // Season and episode reviews stand alone; there is no log to edit.
        log: null,
        author: buildAuthorFromRow(reviewRow),
        media: {
          tmdbId: seriesTmdbId,
          title: seriesData ? `${seriesData.title} · ${seriesLabel}` : `Unknown series · ${seriesLabel}`,
          posterPath: seriesData?.posterPath ?? null,
          releaseYear: seriesData?.releaseYear ?? null,
          genres: seriesData?.genres ?? [],
          director: null,
          creator: seriesData?.creator ?? null,
        },
        engagement: buildEngagementSummary(likeRow, commentRow, viewerLikeRow, viewerUserId),
      };
    }

    return null;
  }
}
