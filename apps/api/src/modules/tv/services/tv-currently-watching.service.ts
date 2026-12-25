import { getSeriesDetails as tmdbGetDetails } from "../../../infrastructure/tmdb/tv";
import { TvEpisodeInteractionsRepository } from "../repositories/tv-episode-interactions.repository";
import { findNextUnwatchedEpisode } from "../helpers/tv-tracking.helper";
import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  loadMediaOverlays,
  localizeTitleValue,
} from "../../media/helpers/media-nested-localization.helper";

export class TvCurrentlyWatchingService {
  // Series whose watch status is "watching", most recently-watched first. One grouped query picks the candidates (capped by
  // `limit`, already carrying watched counts); one more batch-fetches their
  // watched episodes for "up next". TMDB detail per series is cached.
  static async getCurrentlyWatching(
    viewerUserId: string,
    limit: number,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const candidates = await TvEpisodeInteractionsRepository.getInProgressSeriesForUser(
      viewerUserId,
      limit,
    );
    if (candidates.length === 0) {
      return [];
    }

    const [tmdbDetails, watchedEpisodes, overlays] = await Promise.all([
      Promise.all(candidates.map((candidate) => tmdbGetDetails(candidate.tmdbId).catch(() => null))),
      TvEpisodeInteractionsRepository.getWatchedRegularEpisodesForSeries(
        viewerUserId,
        candidates.map((candidate) => candidate.seriesId),
      ),
      loadMediaOverlays(
        locale,
        candidates.map((candidate) => ({ mediaType: "tv" as const, tmdbId: candidate.tmdbId })),
      ),
    ]);

    const watchedKeysBySeriesId = new Map<number, Set<string>>();
    for (const episode of watchedEpisodes) {
      let keys = watchedKeysBySeriesId.get(episode.seriesId);
      if (!keys) {
        keys = new Set();
        watchedKeysBySeriesId.set(episode.seriesId, keys);
      }
      keys.add(`${episode.seasonNumber}:${episode.episodeNumber}`);
    }

    return candidates.map((candidate, index) => {
      const numberOfEpisodes = candidate.numberOfEpisodes ?? 0;
      const progressPercent =
        numberOfEpisodes > 0
          ? Math.round((candidate.watchedEpisodesCount / numberOfEpisodes) * 100)
          : 0;
      const localized = localizeTitleValue({
        locale,
        overlays,
        mediaType: "tv",
        tmdbId: candidate.tmdbId,
        title: candidate.title,
      });
      const currentEpisode = findNextUnwatchedEpisode(
        tmdbDetails[index] ?? null,
        watchedKeysBySeriesId.get(candidate.seriesId) ?? new Set(),
        locale,
      );

      return {
        tmdbId: candidate.tmdbId,
        title: localized.title ?? candidate.title,
        translationFallback: localized.translationFallback,
        posterPath: candidate.posterPath,
        backdropPath: candidate.backdropPath,
        firstAirYear: candidate.firstAirYear,
        numberOfSeasons: candidate.numberOfSeasons,
        numberOfEpisodes: candidate.numberOfEpisodes,
        watchedEpisodesCount: candidate.watchedEpisodesCount,
        progressPercent,
        lastWatchedAt: candidate.lastWatchedAt,
        currentEpisode: currentEpisode
          ? { ...currentEpisode, translationFallback: false }
          : null,
      };
    });
  }
}
