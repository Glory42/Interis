import { seriesEpisodeInteractions, seriesSeasonInteractions } from "../../src/infrastructure/database/entities";
import type { UserKey } from "./accounts-data";
import { atDaysAgo, recordActivity } from "./context";
import { seriesSubjectMetadata } from "./media-metadata";
import type { SeedSeriesTrackSpec } from "./series-content-data";
import type { CatalogSeries, SeedContext } from "./types";

export type SeasonRow = {
  userId: string;
  seriesId: number;
  seasonNumber: number;
  watched: boolean;
  liked: boolean;
  rating: number | null;
  updatedAt: Date;
};

export type EpisodeRow = {
  userId: string;
  seriesId: number;
  seasonNumber: number;
  episodeNumber: number;
  watched: boolean;
  watchedImplicitly: boolean;
  liked: boolean;
  rating: number | null;
  updatedAt: Date;
};

export type SeriesRows = {
  seasons: Map<number, SeasonRow>;
  episodes: Map<string, EpisodeRow>;
};

export const episodeKey = (season: number, episode: number): string => `${season}:${episode}`;

export const baseSeason = (
  userId: string,
  series: CatalogSeries,
  seasonNumber: number,
  updatedAt: Date,
): SeasonRow => ({
  userId,
  seriesId: series.id,
  seasonNumber,
  watched: false,
  liked: false,
  rating: null,
  updatedAt,
});

export const baseEpisode = (
  userId: string,
  series: CatalogSeries,
  seasonNumber: number,
  episodeNumber: number,
  updatedAt: Date,
  watched = true,
): EpisodeRow => ({
  userId,
  seriesId: series.id,
  seasonNumber,
  episodeNumber,
  watched,
  watchedImplicitly: false,
  liked: false,
  rating: null,
  updatedAt,
});

export const completeSeriesRows = (
  userId: string,
  series: CatalogSeries,
  watchedAt: Date,
): SeriesRows => {
  const rows: SeriesRows = { seasons: new Map(), episodes: new Map() };
  series.seasonEpisodes.forEach((episodeCount, index) => {
    const seasonNumber = index + 1;
    rows.seasons.set(seasonNumber, {
      ...baseSeason(userId, series, seasonNumber, watchedAt),
      watched: true,
    });
    for (let episodeNumber = 1; episodeNumber <= episodeCount; episodeNumber += 1) {
      rows.episodes.set(
        episodeKey(seasonNumber, episodeNumber),
        baseEpisode(userId, series, seasonNumber, episodeNumber, watchedAt),
      );
    }
  });
  return rows;
};

export const progressSeriesRows = (
  ctx: SeedContext,
  userId: string,
  series: CatalogSeries,
  track: SeedSeriesTrackSpec,
): SeriesRows => {
  if (track.status === "completed") {
    return completeSeriesRows(userId, series, atDaysAgo(ctx.now, track.daysAgo, 3));
  }
  const rows: SeriesRows = { seasons: new Map(), episodes: new Map() };
  const progress = track.progress;
  if (!progress) return rows;

  series.seasonEpisodes.forEach((episodeCount, index) => {
    const seasonNumber = index + 1;
    const isCurrent = seasonNumber === progress.season;
    const isBefore = seasonNumber < progress.season;
    const through = isBefore
      ? episodeCount
      : isCurrent
        ? Math.min(Math.max(progress.throughEpisode, 0), episodeCount)
        : 0;
    const rating = progress.seasonRatings?.[seasonNumber] ?? null;
    const liked = progress.seasonLiked?.includes(seasonNumber) ?? false;

    if (through > 0 || rating !== null || liked) {
      const seasonUpdatedAt = atDaysAgo(
        ctx.now,
        track.daysAgo + (isBefore ? (progress.season - seasonNumber) * 7 : 0),
        7,
      );
      rows.seasons.set(seasonNumber, {
        ...baseSeason(userId, series, seasonNumber, seasonUpdatedAt),
        watched: episodeCount > 0 && through >= episodeCount,
        liked,
        rating,
      });
    }

    for (let episodeNumber = 1; episodeNumber <= through; episodeNumber += 1) {
      const dayOffset = isCurrent ? (through - episodeNumber) * 2 : (progress.season - seasonNumber) * 7;
      const updatedAt = atDaysAgo(ctx.now, track.daysAgo + dayOffset, 4 + (episodeNumber % 10));
      const likedEpisode =
        progress.likedEpisodes?.some(
          ([season, episode]) => season === seasonNumber && episode === episodeNumber,
        ) ?? false;
      const ratedEpisode =
        progress.ratedEpisodes?.find(
          ([season, episode]) => season === seasonNumber && episode === episodeNumber,
        )?.[2] ?? null;
      rows.episodes.set(
        episodeKey(seasonNumber, episodeNumber),
        {
          ...baseEpisode(userId, series, seasonNumber, episodeNumber, updatedAt),
          liked: likedEpisode,
          rating: ratedEpisode,
        },
      );
    }
  });

  return rows;
};

export const insertSeriesCollection = async (
  ctx: SeedContext,
  rows: SeriesRows,
): Promise<void> => {
  const seasons = [...rows.seasons.values()];
  if (seasons.length > 0) {
    await ctx.db.insert(seriesSeasonInteractions).values(seasons);
  }
  const episodes = [...rows.episodes.values()];
  if (episodes.length > 0) {
    await ctx.db.insert(seriesEpisodeInteractions).values(episodes);
  }
};

export const insertLevelActivities = async (
  ctx: SeedContext,
  userKey: UserKey,
  series: CatalogSeries,
  rows: SeriesRows,
): Promise<void> => {
  const subject = seriesSubjectMetadata(series);
  for (const row of rows.seasons.values()) {
    if (row.liked) {
      await recordActivity(ctx, {
        key: `liked:season:${userKey}:${series.key}:${row.seasonNumber}`,
        userKey,
        type: "liked_movie",
        entityId: String(series.id),
        metadata: { ...subject, seasonNumber: row.seasonNumber },
        createdAt: row.updatedAt,
      });
    }
    if (row.rating !== null && row.rating !== undefined) {
      await recordActivity(ctx, {
        key: `rated:season:${userKey}:${series.key}:${row.seasonNumber}`,
        userKey,
        type: "liked_movie",
        entityId: String(series.id),
        metadata: { ...subject, seasonNumber: row.seasonNumber, rating: row.rating },
        createdAt: row.updatedAt,
      });
    }
  }
  for (const row of rows.episodes.values()) {
    if (row.liked) {
      await recordActivity(ctx, {
        key: `liked:episode:${userKey}:${series.key}:${row.seasonNumber}:${row.episodeNumber}`,
        userKey,
        type: "liked_movie",
        entityId: String(series.id),
        metadata: {
          ...subject,
          seasonNumber: row.seasonNumber,
          episodeNumber: row.episodeNumber,
        },
        createdAt: row.updatedAt,
      });
    }
    if (row.rating !== null && row.rating !== undefined) {
      await recordActivity(ctx, {
        key: `rated:episode:${userKey}:${series.key}:${row.seasonNumber}:${row.episodeNumber}`,
        userKey,
        type: "liked_movie",
        entityId: String(series.id),
        metadata: {
          ...subject,
          seasonNumber: row.seasonNumber,
          episodeNumber: row.episodeNumber,
          rating: row.rating,
        },
        createdAt: row.updatedAt,
      });
    }
  }
};

