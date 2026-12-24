import { seriesInteractions } from "../../src/infrastructure/database/entities";
import { USER_KEYS, type UserKey } from "./accounts-data";
import { atDaysAgo, getSeries, getUser, recordActivity } from "./context";
import { seriesSubjectMetadata } from "./media-metadata";
import { insertStandaloneSeriesReviews, insertSeriesLogs } from "./series-logs";
import { insertNestedReviews } from "./series-reviews";
import { insertLevelActivities, insertSeriesCollection, progressSeriesRows } from "./series-rows";
import { SERIES_TRACKS } from "./series-tracks-data";
import type { SeedContext } from "./types";

const insertSeriesTracks = async (ctx: SeedContext, userKey: UserKey): Promise<void> => {
  const user = getUser(ctx, userKey);
  const tracks = SERIES_TRACKS[userKey];

  for (const track of tracks) {
    const series = getSeries(ctx, track.series);
    const updatedAt = atDaysAgo(ctx.now, track.daysAgo, 3);
    const isWatchlisted = track.status === "watchlisted";
    const watchStatus =
      track.status === "watchlisted"
        ? null
        : track.status === "completed"
          ? "completed"
          : track.status;

    await ctx.db.insert(seriesInteractions).values({
      userId: user.id,
      seriesId: series.id,
      liked: track.liked ?? false,
      watchlisted: isWatchlisted,
      watchStatus,
      rating: track.rating ?? null,
      updatedAt,
    });

    const rows = progressSeriesRows(ctx, user.id, series, track);
    await insertNestedReviews(ctx, userKey, series, track, rows);
    await insertSeriesCollection(ctx, rows);
    await insertLevelActivities(ctx, userKey, series, rows);

    const subject = seriesSubjectMetadata(series);
    if (track.liked) {
      await recordActivity(ctx, {
        key: `liked:series:${userKey}:${track.series}`,
        userKey,
        type: "liked_movie",
        entityId: String(series.id),
        metadata: subject,
        createdAt: updatedAt,
      });
    }
    if (isWatchlisted) {
      await recordActivity(ctx, {
        key: `watchlisted:series:${userKey}:${track.series}`,
        userKey,
        type: "watchlisted_movie",
        entityId: String(series.id),
        metadata: subject,
        createdAt: updatedAt,
      });
    }
  }
};

export const seedSeries = async (ctx: SeedContext): Promise<void> => {
  for (const userKey of USER_KEYS) {
    await insertSeriesLogs(ctx, userKey);
    await insertStandaloneSeriesReviews(ctx, userKey);
    await insertSeriesTracks(ctx, userKey);
  }
};
