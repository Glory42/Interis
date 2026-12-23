import {
  diaryTags,
  reviews,
  seriesDiaryEntries,
  seriesInteractions,
} from "../../src/infrastructure/database/entities";
import type { UserKey } from "./accounts-data";
import { atDaysAgo, dayKeyOf, getSeries, getUser, recordActivity, stableUuid } from "./context";
import { seriesSubjectMetadata } from "./media-metadata";
import { SERIES_LOGS } from "./series-content-data";
import { insertSeriesReview } from "./series-reviews";
import { completeSeriesRows, insertSeriesCollection } from "./series-rows";
import type { SeedContext } from "./types";

export const insertSeriesLogs = async (ctx: SeedContext, userKey: UserKey): Promise<void> => {
  const user = getUser(ctx, userKey);
  const spec = SERIES_LOGS[userKey];

  for (const [index, log] of spec.logs.entries()) {
    const series = getSeries(ctx, log.series);
    const createdAt = atDaysAgo(ctx.now, log.daysAgo, 5 + (index % 20));
    const logId = stableUuid(`series-log:${userKey}:${log.series}:${index}`);
    const containsSpoilers = log.review?.containsSpoilers ?? false;
    let reviewId: string | null = null;

    await ctx.db.insert(seriesDiaryEntries).values({
      id: logId,
      userId: user.id,
      seriesId: series.id,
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
          id: stableUuid(`diary-tag:series:${userKey}:${log.series}:${index}:${tag}`),
          userId: user.id,
          serialDiaryEntryId: logId,
          tag,
          createdAt,
        })),
      );
    }

    if (log.review) {
      reviewId = stableUuid(`review:series:${userKey}:${log.series}:log`);
      const reviewCreatedAt = createdAt;
      await ctx.db.insert(reviews).values({
        id: reviewId,
        userId: user.id,
        mediaType: "tv",
        mediaSource: "tmdb",
        mediaSourceId: String(series.tmdbId),
        serialDiaryEntryId: logId,
        content: log.review.text,
        containsSpoilers,
        createdAt: reviewCreatedAt,
        updatedAt: reviewCreatedAt,
      });
      ctx.refs.reviews.push({
        id: reviewId,
        userKey,
        userId: user.id,
        mediaType: "tv",
        tmdbId: series.tmdbId,
        title: series.title,
        posterPath: series.posterPath,
        releaseYear: series.firstAirYear,
        content: log.review.text,
        containsSpoilers,
        createdAt: reviewCreatedAt,
      });
    }

    await ctx.db.insert(seriesInteractions).values({
      userId: user.id,
      seriesId: series.id,
      liked: log.liked ?? false,
      watchlisted: false,
      watchStatus: "completed",
      rating: log.rating ?? null,
      updatedAt: createdAt,
    });

    const rows = completeSeriesRows(user.id, series, createdAt);
    await insertSeriesCollection(ctx, rows);

    const subject = seriesSubjectMetadata(series);
    await recordActivity(ctx, {
      key: `diary:series:${userKey}:${index}`,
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
        key: `liked:series:${userKey}:${log.series}`,
        userKey,
        type: "liked_movie",
        entityId: String(series.id),
        metadata: subject,
        createdAt,
      });
    }
  }
};

export const insertStandaloneSeriesReviews = async (
  ctx: SeedContext,
  userKey: UserKey,
): Promise<void> => {
  const user = getUser(ctx, userKey);
  const spec = SERIES_LOGS[userKey];
  for (const [index, entry] of spec.standaloneReviews.entries()) {
    const series = getSeries(ctx, entry.series);
    const createdAt = atDaysAgo(ctx.now, entry.daysAgo, 8);
    await ctx.db.insert(seriesInteractions).values({
      userId: user.id,
      seriesId: series.id,
      liked: false,
      watchlisted: false,
      watchStatus: "completed",
      rating: null,
      updatedAt: createdAt,
    });
    const rows = completeSeriesRows(user.id, series, createdAt);
    await insertSeriesCollection(ctx, rows);
    await insertSeriesReview(ctx, userKey, series, {
      daysAgo: entry.daysAgo,
      content: entry.review.text,
      containsSpoilers: entry.review.containsSpoilers ?? false,
      tag: `standalone:${index}`,
    });
  }
};

