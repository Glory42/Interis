import type {
  TMDBSeriesDetail,
  TMDBSeriesSeasonDetail,
} from "../../../infrastructure/tmdb/tv";
import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { normalizeVoteAverage } from "../../media/helpers/media-vote-average.helper";
import { episodeFallbackName, episodeRuntimeLabel, seasonFallbackName } from "./tv-fallback-labels.helper";
import type {
  SeriesDetailEpisode,
  SeriesDetailSeason,
  SeriesSeasonDetailResponse,
  SeriesGenre,
} from "../types/tv.types";

type NameLike = {
  name: string;
};

const toIsoDate = (rawDate: string | null | undefined): string | null => {
  if (!rawDate || !/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    return null;
  }

  return rawDate;
};

const toYear = (isoDate: string | null): number | null => {
  if (!isoDate) {
    return null;
  }

  const parsedYear = Number.parseInt(isoDate.slice(0, 4), 10);
  return Number.isNaN(parsedYear) ? null : parsedYear;
};
export const toNullableTrimmedText = (value: string | null | undefined): string | null => {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const toPrimaryName = (values: NameLike[]): string | null => {
  for (const value of values) {
    const normalized = toNullableTrimmedText(value.name);
    if (normalized) {
      return normalized;
    }
  }

  return null;
};

const toPrimaryEpisodeRuntime = (episodeRunTimes: number[]): number | null => {
  for (const runtime of episodeRunTimes) {
    if (Number.isFinite(runtime) && runtime > 0) {
      return Math.floor(runtime);
    }
  }

  return null;
};

const toNonNegativeIntegerOrNull = (value: number | null): number | null => {
  if (value === null || !Number.isFinite(value) || value < 0) {
    return null;
  }

  return Math.floor(value);
};

const toNullableTrimmedTextFromNullable = (
  value: string | null | undefined,
): string | null => {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const SERIES_NORMALIZATION_CONTRACT = {
  title: "TMDB tv.name",
  firstAirDate: "TMDB tv.first_air_date",
  episodeRuntime: "First positive TMDB tv.episode_run_time entry",
  creator: "First TMDB tv.created_by.name value",
  network: "First TMDB tv.networks.name value",
} as const;

export const normalizeSeriesGenres = (rawGenres: unknown): SeriesGenre[] => {
  if (!Array.isArray(rawGenres)) {
    return [];
  }

  return rawGenres
    .map((genre) => {
      if (!genre || typeof genre !== "object") {
        return null;
      }

      const maybeId = (genre as { id?: unknown }).id;
      const maybeName = (genre as { name?: unknown }).name;

      if (typeof maybeId !== "number" || typeof maybeName !== "string") {
        return null;
      }

      return {
        id: maybeId,
        name: maybeName,
      };
    })
    .filter((genre): genre is SeriesGenre => genre !== null);
};

export const normalizeTmdbSeriesDetail = (detail: TMDBSeriesDetail) => {
  const firstAirDate = toIsoDate(detail.first_air_date);
  const lastAirDate = toIsoDate(detail.last_air_date);

  return {
    tmdbId: detail.id,
    title: detail.name,
    originalTitle: toNullableTrimmedText(detail.original_name),
    posterPath: detail.poster_path,
    backdropPath: detail.backdrop_path,
    firstAirDate,
    firstAirYear: toYear(firstAirDate),
    lastAirDate,
    creator: toPrimaryName(detail.created_by),
    network: toPrimaryName(detail.networks),
    episodeRuntime: toPrimaryEpisodeRuntime(detail.episode_run_time),
    numberOfSeasons: toNonNegativeIntegerOrNull(detail.number_of_seasons),
    numberOfEpisodes:
      detail.seasons
        .filter((s) => s.season_number > 0)
        .reduce((sum, s) => sum + (s.episode_count ?? 0), 0) || null,
    status: toNullableTrimmedText(detail.status),
    overview: toNullableTrimmedText(detail.overview),
    tagline: toNullableTrimmedText(detail.tagline),
    languageCode: toNullableTrimmedText(detail.original_language)?.toLowerCase() ?? null,
    genres: detail.genres,
  };
};

type SeasonItemsSource = {
  seasons: Array<
    TMDBSeriesDetail["seasons"][number] & { translationFallback?: boolean }
  >;
};

export const toNormalizedSeasonItems = (
  detail: SeasonItemsSource,
): SeriesDetailSeason[] => {
  return detail.seasons
    .map((season) => ({
      id: season.id,
      seasonNumber: season.season_number,
      name: season.name,
      episodeCount: toNonNegativeIntegerOrNull(season.episode_count),
      airDate: toIsoDate(season.air_date),
      posterPath: season.poster_path,
      viewerInteraction: null,
      translationFallback: season.translationFallback ?? false,
    }))
    .sort((leftSeason, rightSeason) => leftSeason.seasonNumber - rightSeason.seasonNumber);
};

export const toTmdbRatingOutOfTen = (input: {
  voteAverage: number;
  voteCount: number;
}): number | null => {
  if (input.voteCount <= 0) return null;
  return normalizeVoteAverage(input.voteAverage);
};


const toEpisodeRuntimeLabel = (
  runtimeMinutes: number | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string | null => {
  if (
    runtimeMinutes === null ||
    runtimeMinutes === undefined ||
    !Number.isFinite(runtimeMinutes) ||
    runtimeMinutes <= 0
  ) {
    return null;
  }

  return episodeRuntimeLabel(Math.floor(runtimeMinutes), locale);
};

type LocalizedSeasonDetailLike = Omit<TMDBSeriesSeasonDetail, "episodes"> & {
  translationFallback?: boolean;
  episodes: Array<
    TMDBSeriesSeasonDetail["episodes"][number] & { translationFallback?: boolean }
  >;
};

export const toNormalizedSeasonEpisodeItems = (
  seasonDetail: LocalizedSeasonDetailLike,
  locale: Locale = DEFAULT_LOCALE,
): SeriesDetailEpisode[] => {
  return seasonDetail.episodes
    .map((episode) => ({
      id: episode.id,
      seasonNumber: episode.season_number,
      episodeNumber: episode.episode_number,
      name:
        toNullableTrimmedTextFromNullable(episode.name) ??
        episodeFallbackName(episode.episode_number, locale),
      overview: toNullableTrimmedTextFromNullable(episode.overview),
      airDate: toIsoDate(episode.air_date),
      stillPath: episode.still_path,
      runtimeMinutes: toNonNegativeIntegerOrNull(episode.runtime ?? null),
      runtimeLabel: toEpisodeRuntimeLabel(episode.runtime, locale),
      viewerInteraction: null,
      translationFallback: episode.translationFallback ?? false,
    }))
    .sort((leftEpisode, rightEpisode) => leftEpisode.episodeNumber - rightEpisode.episodeNumber);
};

export const toNormalizedSeasonDetail = (
  tmdbId: number,
  seasonDetail: LocalizedSeasonDetailLike,
  locale: Locale = DEFAULT_LOCALE,
): SeriesSeasonDetailResponse => {
  return {
    tmdbId,
    season: {
      id: seasonDetail.id,
      seasonNumber: seasonDetail.season_number,
      name:
        toNullableTrimmedTextFromNullable(seasonDetail.name) ??
        seasonFallbackName(seasonDetail.season_number, locale),
      overview: toNullableTrimmedTextFromNullable(seasonDetail.overview),
      airDate: toIsoDate(seasonDetail.air_date),
      posterPath: seasonDetail.poster_path,
      episodeCount: seasonDetail.episodes.length,
      translationFallback: seasonDetail.translationFallback ?? false,
    },
    episodes: toNormalizedSeasonEpisodeItems(seasonDetail, locale),
  };
};



export const toDistinctValues = (values: Array<string | null | undefined>): string[] => {
  const seen = new Set<string>();

  for (const value of values) {
    const normalized = toNullableTrimmedText(value);
    if (!normalized) {
      continue;
    }

    seen.add(normalized);
  }

  return [...seen];
};
