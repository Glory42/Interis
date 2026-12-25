import type { UserSearchResult } from "@/features/profile/api";
import type { UnifiedSearchResult } from "@/features/search/api";
import type { TmdbSearchSeries } from "@/features/tv/api";
import type { TmdbSearchFilm } from "@/types/api";
import type { FilmResultEntry, SeriesResultEntry, UserResultEntry } from "./types";

export const toUserEntry = (profile: UserSearchResult): UserResultEntry => {
  const profileName = profile.displayUsername?.trim() || profile.username;

  return {
    kind: "users",
    id: `users-${profile.id}`,
    userId: profile.id,
    username: profile.username,
    displayName: profileName,
    avatarUrl: profile.avatarUrl ?? null,
  };
};

export const toFilmEntry = (movie: TmdbSearchFilm): FilmResultEntry => ({
  kind: "movie",
  id: `movie-${movie.id}`,
  tmdbId: movie.id,
  title: movie.title,
  posterPath: movie.poster_path,
  releaseDate: movie.release_date,
  credit: null,
  translationFallback: movie.translationFallback,
});

export const toSeriesEntry = (series: TmdbSearchSeries): SeriesResultEntry => ({
  kind: "serials",
  id: `serials-${series.id}`,
  tmdbId: series.id,
  title: series.name,
  posterPath: series.poster_path,
  firstAirDate: series.first_air_date,
  credit: null,
  translationFallback: series.translationFallback,
});

export const toTitleEntry = (
  result: UnifiedSearchResult,
): FilmResultEntry | SeriesResultEntry => {
  if (result.mediaType === "movie") {
    return {
      kind: "movie",
      id: `movie-${result.tmdbId}`,
      tmdbId: result.tmdbId,
      title: result.title,
      posterPath: result.posterPath,
      releaseDate: result.releaseDate ?? "",
      credit: result.credit,
      translationFallback: result.translationFallback,
    };
  }

  return {
    kind: "serials",
    id: `serials-${result.tmdbId}`,
    tmdbId: result.tmdbId,
    title: result.title,
    posterPath: result.posterPath,
    firstAirDate: result.releaseDate ?? "",
    credit: result.credit,
    translationFallback: result.translationFallback,
  };
};

export const toYear = (value: string | null | undefined): string | null => {
  if (!value || value.length < 4) {
    return null;
  }

  return value.slice(0, 4);
};
