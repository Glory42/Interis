import { diaryEntries, diaryTags, filmInteractions, reviews } from "../../src/infrastructure/database/entities";
import { FILM_CONTENT } from "./film-content-data";
import { USER_KEYS, type UserKey } from "./accounts-data";
import {
  atDaysAgo,
  dayKeyOf,
  excerptOf,
  getFilm,
  getUser,
  recordActivity,
  stableUuid,
} from "./context";
import type { SeedContext } from "./types";
import { filmSubjectMetadata, reviewCreatedMetadata } from "./media-metadata";

const insertFilmLogs = async (ctx: SeedContext, userKey: UserKey): Promise<void> => {
  const user = getUser(ctx, userKey);
  const spec = FILM_CONTENT[userKey];

  for (const [index, log] of spec.logs.entries()) {
    const film = getFilm(ctx, log.film);
    const createdAt = atDaysAgo(ctx.now, log.daysAgo, 5 + (index % 20));
    const logId = stableUuid(`film-log:${userKey}:${log.film}:${index}`);
    const reviewId = log.review ? stableUuid(`review:film:${userKey}:${log.film}`) : null;
    const containsSpoilers = log.review?.containsSpoilers ?? false;

    await ctx.db.insert(diaryEntries).values({
      id: logId,
      userId: user.id,
      movieId: film.id,
      watchedDate: dayKeyOf(atDaysAgo(ctx.now, log.daysAgo)),
      rating: log.rating ?? null,
      rewatch: log.rewatch ?? false,
      note: log.note ?? null,
      createdAt,
      updatedAt: createdAt,
    });

    if (log.tags && log.tags.length > 0) {
      await ctx.db.insert(diaryTags).values(
        log.tags.map((tag) => ({
          id: stableUuid(`diary-tag:film:${userKey}:${log.film}:${index}:${tag}`),
          userId: user.id,
          diaryEntryId: logId,
          tag,
          createdAt,
        })),
      );
    }

    await ctx.db.insert(filmInteractions).values({
      userId: user.id,
      movieId: film.id,
      liked: log.liked ?? false,
      watchlisted: false,
      rating: log.rating ?? null,
      isWatched: true,
      updatedAt: createdAt,
    });

    if (reviewId && log.review) {
      await ctx.db.insert(reviews).values({
        id: reviewId,
        userId: user.id,
        mediaType: "movie",
        mediaSource: "tmdb",
        mediaSourceId: String(film.tmdbId),
        movieId: film.id,
        diaryEntryId: logId,
        content: log.review.text,
        containsSpoilers,
        createdAt,
        updatedAt: createdAt,
      });
      ctx.refs.reviews.push({
        id: reviewId,
        userKey,
        userId: user.id,
        mediaType: "movie",
        tmdbId: film.tmdbId,
        title: film.title,
        posterPath: film.posterPath,
        releaseYear: film.releaseYear,
        content: log.review.text,
        containsSpoilers,
        createdAt,
      });
    }

    const subject = filmSubjectMetadata(film);
    await recordActivity(ctx, {
      key: `diary:film:${userKey}:${index}`,
      userKey,
      type: "diary_entry",
      entityId: logId,
      metadata: {
        ...subject,
        rating: log.rating ?? null,
        rewatch: log.rewatch ?? false,
        hasReview: Boolean(log.review),
        reviewId,
      },
      createdAt,
    });

    if (log.liked) {
      await recordActivity(ctx, {
        key: `liked:film:${userKey}:${log.film}`,
        userKey,
        type: "liked_movie",
        entityId: String(film.id),
        metadata: subject,
        createdAt,
      });
    }
  }
};

const insertStandaloneFilmReviews = async (ctx: SeedContext, userKey: UserKey): Promise<void> => {
  const user = getUser(ctx, userKey);
  const spec = FILM_CONTENT[userKey];

  for (const entry of spec.standaloneReviews) {
    const film = getFilm(ctx, entry.film);
    const createdAt = atDaysAgo(ctx.now, entry.daysAgo, 7);
    const reviewId = stableUuid(`review:film-standalone:${userKey}:${entry.film}`);
    const containsSpoilers = entry.review.containsSpoilers ?? false;

    await ctx.db.insert(reviews).values({
      id: reviewId,
      userId: user.id,
      mediaType: "movie",
      mediaSource: "tmdb",
      mediaSourceId: String(film.tmdbId),
      movieId: film.id,
      content: entry.review.text,
      containsSpoilers,
      createdAt,
      updatedAt: createdAt,
    });

    await ctx.db.insert(filmInteractions).values({
      userId: user.id,
      movieId: film.id,
      liked: false,
      watchlisted: false,
      rating: null,
      isWatched: true,
      updatedAt: createdAt,
    });

    ctx.refs.reviews.push({
      id: reviewId,
      userKey,
      userId: user.id,
      mediaType: "movie",
      tmdbId: film.tmdbId,
      title: film.title,
      posterPath: film.posterPath,
      releaseYear: film.releaseYear,
      content: entry.review.text,
      containsSpoilers,
      createdAt,
    });

    await recordActivity(ctx, {
      key: `review:film-standalone:${userKey}:${entry.film}`,
      userKey,
      type: "review",
      entityId: reviewId,
      metadata: {
        ...filmSubjectMetadata(film),
        ...reviewCreatedMetadata({ reviewId, content: entry.review.text, containsSpoilers, excerptOf }),
      },
      createdAt,
    });
  }
};

const insertFilmWatchlist = async (ctx: SeedContext, userKey: UserKey): Promise<void> => {
  const user = getUser(ctx, userKey);
  const spec = FILM_CONTENT[userKey];

  for (const entry of spec.watchlist) {
    const film = getFilm(ctx, entry.film);
    const createdAt = atDaysAgo(ctx.now, entry.daysAgo, 11);
    await ctx.db.insert(filmInteractions).values({
      userId: user.id,
      movieId: film.id,
      liked: false,
      watchlisted: true,
      rating: null,
      isWatched: false,
      updatedAt: createdAt,
    });

    await recordActivity(ctx, {
      key: `watchlisted:film:${userKey}:${entry.film}`,
      userKey,
      type: "watchlisted_movie",
      entityId: String(film.id),
      metadata: filmSubjectMetadata(film),
      createdAt,
    });
  }
};

export const seedFilms = async (ctx: SeedContext): Promise<void> => {
  for (const userKey of USER_KEYS) {
    await insertFilmLogs(ctx, userKey);
    await insertStandaloneFilmReviews(ctx, userKey);
    await insertFilmWatchlist(ctx, userKey);
  }
};
