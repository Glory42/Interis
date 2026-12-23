import { reviews } from "../../src/infrastructure/database/entities";
import type { UserKey } from "./accounts-data";
import { atDaysAgo, excerptOf, getUser, recordActivity, stableUuid } from "./context";
import { reviewCreatedMetadata, seriesSubjectMetadata } from "./media-metadata";
import { baseEpisode, baseSeason, episodeKey, type SeriesRows } from "./series-rows";
import type { SeedSeriesTrackSpec } from "./series-content-data";
import type { CatalogSeries, SeedContext, SeedReviewRef } from "./types";

export const insertNestedReviews = async (
  ctx: SeedContext,
  userKey: UserKey,
  series: CatalogSeries,
  track: SeedSeriesTrackSpec,
  rows: SeriesRows,
): Promise<void> => {
  const user = getUser(ctx, userKey);
  const subject = seriesSubjectMetadata(series);

  for (const entry of track.reviews ?? []) {
    const createdAt = atDaysAgo(ctx.now, entry.daysAgo, 2);
    const containsSpoilers = entry.review.containsSpoilers ?? false;
    const isSeason = entry.kind === "season";
    const reviewId = stableUuid(
      isSeason
        ? `review:season:${userKey}:${series.key}:${entry.season}`
        : `review:episode:${userKey}:${series.key}:${entry.season}:${entry.episode}`,
    );
    const mediaSourceId = isSeason
      ? `${series.tmdbId}:${entry.season}`
      : `${series.tmdbId}:${entry.season}:${entry.episode}`;
    const mediaType = isSeason ? ("tv_season" as const) : ("tv_episode" as const);

    if (isSeason) {
      if (!rows.seasons.has(entry.season)) {
        rows.seasons.set(
          entry.season,
          baseSeason(user.id, series, entry.season, createdAt),
        );
      }
    } else {
      const key = episodeKey(entry.season, entry.episode);
      if (!rows.episodes.has(key)) {
        rows.episodes.set(
          key,
          baseEpisode(user.id, series, entry.season, entry.episode, createdAt),
        );
      }
    }

    await ctx.db.insert(reviews).values({
      id: reviewId,
      userId: user.id,
      mediaType,
      mediaSource: "tmdb",
      mediaSourceId,
      content: entry.review.text,
      containsSpoilers,
      createdAt,
      updatedAt: createdAt,
    });

    const ref: SeedReviewRef = {
      id: reviewId,
      userKey,
      userId: user.id,
      mediaType,
      tmdbId: series.tmdbId,
      title: series.title,
      posterPath: series.posterPath,
      releaseYear: series.firstAirYear,
      content: entry.review.text,
      containsSpoilers,
      createdAt,
    };
    ctx.refs.reviews.push(ref);

    const scope = isSeason
      ? { seasonNumber: entry.season }
      : { seasonNumber: entry.season, episodeNumber: entry.episode };
    await recordActivity(ctx, {
      key: `review:${mediaType}:${userKey}:${series.key}:${entry.season}:${isSeason ? "" : entry.episode}`,
      userKey,
      type: "review",
      entityId: reviewId,
      metadata: {
        ...subject,
        ...scope,
        ...reviewCreatedMetadata({
          reviewId,
          content: entry.review.text,
          containsSpoilers,
          excerptOf,
        }),
      },
      createdAt,
    });
  }
};

export const insertSeriesReview = async (
  ctx: SeedContext,
  userKey: UserKey,
  series: CatalogSeries,
  input: {
    daysAgo: number;
    content: string;
    containsSpoilers: boolean;
    tag: string;
  },
): Promise<string> => {
  const user = getUser(ctx, userKey);
  const createdAt = atDaysAgo(ctx.now, input.daysAgo, 7);
  const reviewId = stableUuid(`review:series:${userKey}:${series.key}:${input.tag}`);
  await ctx.db.insert(reviews).values({
    id: reviewId,
    userId: user.id,
    mediaType: "tv",
    mediaSource: "tmdb",
    mediaSourceId: String(series.tmdbId),
    content: input.content,
    containsSpoilers: input.containsSpoilers,
    createdAt,
    updatedAt: createdAt,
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
    content: input.content,
    containsSpoilers: input.containsSpoilers,
    createdAt,
  });
  await recordActivity(ctx, {
    key: `review:series:${userKey}:${series.key}:${input.tag}`,
    userKey,
    type: "review",
    entityId: reviewId,
    metadata: {
      ...seriesSubjectMetadata(series),
      ...reviewCreatedMetadata({
        reviewId,
        content: input.content,
        containsSpoilers: input.containsSpoilers,
        excerptOf,
      }),
    },
    createdAt,
  });
  return reviewId;
};

