import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { getSeriesSeasonDetails as tmdbGetSeasonDetails } from "../../../infrastructure/tmdb/tv";
import { episodeFallbackName } from "./tv-fallback-labels.helper";
import type { SeriesSeasonEpisodeReviewRow } from "../repositories/tv-season-episode-reviews.repository";
import type { SeriesDetailReviewItem } from "../types/tv.types";

type SeriesReviewRow = {
  id: string;
  content: string;
  containsSpoilers: boolean;
  createdAt: Date;
  updatedAt: Date;
  watchedDate: string | null;
  rating: number | null;
  userId: string;
  authorUsername: string;
  authorDisplayUsername: string | null;
  authorAvatarUrl: string | null;
};

export const resolveSeriesReviewItems = (
  reviewRows: SeriesReviewRow[],
  likeCountByReviewId: Map<string, number>,
  viewerLikedReviewIds: Set<string>,
): SeriesDetailReviewItem[] =>
  reviewRows.map((reviewRow) => ({
    id: reviewRow.id,
    content: reviewRow.content,
    containsSpoilers: reviewRow.containsSpoilers,
    createdAt: reviewRow.createdAt,
    updatedAt: reviewRow.updatedAt,
    watchedDate: reviewRow.watchedDate,
    rating: reviewRow.rating,
    likeCount: likeCountByReviewId.get(reviewRow.id) ?? 0,
    viewerHasLiked: viewerLikedReviewIds.has(reviewRow.id),
    author: {
      id: reviewRow.userId,
      username: reviewRow.authorUsername,
      displayUsername: reviewRow.authorDisplayUsername,
      avatarUrl: reviewRow.authorAvatarUrl,
    },
    context: null,
  }));

// Builds the season/episode review items for a series detail response,
// resolving each episode review's episode name via one cached TMDB
// season-detail fetch per distinct season referenced (not per review).
export const resolveSeasonEpisodeReviewItems = async (
  tmdbId: number,
  seasonEpisodeReviewRows: SeriesSeasonEpisodeReviewRow[],
  likeCountByReviewId: Map<string, number>,
  viewerLikedReviewIds: Set<string>,
  locale: Locale = DEFAULT_LOCALE,
): Promise<SeriesDetailReviewItem[]> => {
  const distinctEpisodeReviewSeasons = [
    ...new Set(
      seasonEpisodeReviewRows
        .filter((row) => row.episodeNumber !== null)
        .map((row) => row.seasonNumber),
    ),
  ];
  const episodeReviewSeasonDetails = await Promise.all(
    distinctEpisodeReviewSeasons.map((seasonNumber) =>
      tmdbGetSeasonDetails(tmdbId, seasonNumber, locale).catch(() => null),
    ),
  );
  const episodeBySeasonAndEpisode = new Map<
    string,
    { name: string; translationFallback: boolean }
  >();
  distinctEpisodeReviewSeasons.forEach((seasonNumber, index) => {
    for (const episode of episodeReviewSeasonDetails[index]?.episodes ?? []) {
      episodeBySeasonAndEpisode.set(`${seasonNumber}:${episode.episode_number}`, {
        name: episode.name || episodeFallbackName(episode.episode_number, locale),
        translationFallback: episode.translationFallback ?? false,
      });
    }
  });

  return seasonEpisodeReviewRows.map((row) => {
    const episodeContext =
      row.episodeNumber !== null
        ? episodeBySeasonAndEpisode.get(`${row.seasonNumber}:${row.episodeNumber}`) ?? null
        : null;
    return {
      id: row.id,
      content: row.content,
      containsSpoilers: row.containsSpoilers,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      watchedDate: null,
      rating: row.rating,
      likeCount: likeCountByReviewId.get(row.id) ?? 0,
      viewerHasLiked: viewerLikedReviewIds.has(row.id),
      author: {
        id: row.userId,
        username: row.authorUsername,
        displayUsername: row.authorDisplayUsername,
        avatarUrl: row.authorAvatarUrl,
      },
      context: {
        seasonNumber: row.seasonNumber,
        episodeNumber: row.episodeNumber,
        episodeName: episodeContext?.name ?? null,
        translationFallback: episodeContext?.translationFallback ?? false,
      },
    };
  });
};
