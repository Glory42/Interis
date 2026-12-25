import type {
  TMDBDiscoverFilm,
  TMDBFilmGenre,
} from "../../../../infrastructure/tmdb/films";
import { applyLocalizedGenreNames } from "../../../media/helpers/media-translation.helper";
import { normalizeVoteAverage } from "../../../media/helpers/media-vote-average.helper";
import {
  normalizeFilmGenres,
  toTmdbReleaseDate,
  toTmdbReleaseYear,
} from "../../helpers/films-format.helper";
import { FilmsRepository } from "../../repositories/films.repository";
import type {
  ArchiveGenre,
  FilmArchiveItem,
  LocalArchiveAggregate,
} from "../../types/films.types";

export const getLocalArchiveAggregatesByTmdbIds = async (
  tmdbIds: number[],
): Promise<Map<number, LocalArchiveAggregate>> => {
  const rows = await FilmsRepository.getLocalArchiveAggregateRowsByTmdbIds(tmdbIds);

  return new Map(
    rows.map((row) => [
      row.tmdbId,
      {
        tmdbId: row.tmdbId,
        releaseDate: row.releaseDate,
        releaseYear: row.releaseYear,
        director: row.director,
        languageCode: null,
        genres: normalizeFilmGenres(row.genres),
        logCount: row.logCount,
        avgRatingOutOfTen: row.avgRatingOutOfTen,
        tmdbRatingOutOfTen: null,
        tmdbVoteCount: null,
        ratedLogCount: row.ratedLogCount,
      },
    ]),
  );
};

export const mapTmdbArchiveFilm = (
  tmdbMovie: TMDBDiscoverFilm & { translationFallback?: boolean },
  genreById: Map<number, TMDBFilmGenre>,
  localAggregate: LocalArchiveAggregate | undefined,
): FilmArchiveItem => {
  const releaseDate = toTmdbReleaseDate(tmdbMovie.release_date);
  const releaseYear = toTmdbReleaseYear(releaseDate);

  const genresFromTmdb = tmdbMovie.genre_ids
    .map((genreId) => {
      const genre = genreById.get(genreId);
      if (!genre) {
        return null;
      }

      return {
        id: genre.id,
        name: genre.name,
      };
    })
    .filter((genre): genre is ArchiveGenre => genre !== null);

  const fallbackGenres = applyLocalizedGenreNames(
    localAggregate?.genres ?? [],
    [...genreById.values()],
  );
  const genres = genresFromTmdb.length > 0 ? genresFromTmdb : fallbackGenres;

  return {
    tmdbId: tmdbMovie.id,
    title: tmdbMovie.title,
    posterPath: tmdbMovie.poster_path,
    backdropPath: tmdbMovie.backdrop_path,
    releaseDate: localAggregate?.releaseDate ?? releaseDate,
    releaseYear: localAggregate?.releaseYear ?? releaseYear,
    director: localAggregate?.director ?? null,
    languageCode:
      localAggregate?.languageCode ??
      (tmdbMovie.original_language.trim().length > 0
        ? tmdbMovie.original_language.toLowerCase()
        : null),
    genres,
    primaryGenre: genres[0]?.name ?? null,
    logCount: localAggregate?.logCount ?? 0,
    avgRatingOutOfTen: localAggregate?.avgRatingOutOfTen ?? null,
    tmdbRatingOutOfTen:
      localAggregate?.tmdbRatingOutOfTen ??
      normalizeVoteAverage(tmdbMovie.vote_average),
    tmdbVoteCount: localAggregate?.tmdbVoteCount ?? tmdbMovie.vote_count,
    ratedLogCount: localAggregate?.ratedLogCount ?? 0,
    viewerHasLogged: false,
    viewerWatchlisted: false,
    translationFallback: tmdbMovie.translationFallback ?? false,
  };
};
