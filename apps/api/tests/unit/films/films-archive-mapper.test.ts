import { describe, expect, it } from "bun:test";
import type { TMDBDiscoverFilm, TMDBFilmGenre } from "../../../src/infrastructure/tmdb/films";
import { mapTmdbArchiveFilm } from "../../../src/modules/films/services/archive/films-archive-mapper.helper";
import type { LocalArchiveAggregate } from "../../../src/modules/films/types/films.types";

const genreById = new Map<number, TMDBFilmGenre>([
  [18, { id: 18, name: "Drama" }],
  [28, { id: 28, name: "Action" }],
]);

const tmdbFilm = (overrides: Partial<TMDBDiscoverFilm> = {}): TMDBDiscoverFilm => ({
  id: 550,
  title: "Fight Club",
  poster_path: "/poster.jpg",
  backdrop_path: "/backdrop.jpg",
  release_date: "1999-10-15",
  original_language: "EN",
  vote_average: 8.4,
  vote_count: 30000,
  overview: "An insomniac...",
  genre_ids: [18, 999],
  popularity: 100,
  ...overrides,
});

const localAggregate = (overrides: Partial<LocalArchiveAggregate> = {}): LocalArchiveAggregate => ({
  tmdbId: 550,
  releaseDate: "1999-10-15",
  releaseYear: 1999,
  director: "David Fincher",
  languageCode: "en",
  genres: [{ id: 18, name: "Drama" }],
  logCount: 12,
  avgRatingOutOfTen: 8.5,
  tmdbRatingOutOfTen: 8.4,
  tmdbVoteCount: 30000,
  ratedLogCount: 7,
  ...overrides,
});

describe("mapTmdbArchiveFilm", () => {
  it("maps TMDB fields, known genres and normalized rating when no local aggregate exists", () => {
    const item = mapTmdbArchiveFilm(tmdbFilm(), genreById, undefined);

    expect(item).toMatchObject({
      tmdbId: 550,
      title: "Fight Club",
      releaseDate: "1999-10-15",
      releaseYear: 1999,
      languageCode: "en",
      genres: [{ id: 18, name: "Drama" }],
      primaryGenre: "Drama",
      tmdbRatingOutOfTen: 8.4,
      tmdbVoteCount: 30000,
      logCount: 0,
      avgRatingOutOfTen: null,
      ratedLogCount: 0,
      viewerHasLogged: false,
      viewerWatchlisted: false,
    });
  });

  it("prefers local aggregate values and falls back to local genres when TMDB genres are unknown", () => {
    const item = mapTmdbArchiveFilm(
      tmdbFilm({ genre_ids: [999], release_date: "", original_language: "  ", vote_count: 0 }),
      genreById,
      localAggregate({ releaseDate: "1999-10-15", releaseYear: 1999 }),
    );

    expect(item).toMatchObject({
      releaseDate: "1999-10-15",
      releaseYear: 1999,
      director: "David Fincher",
      languageCode: "en",
      genres: [{ id: 18, name: "Drama" }],
      primaryGenre: "Drama",
      logCount: 12,
      avgRatingOutOfTen: 8.5,
      tmdbRatingOutOfTen: 8.4,
      tmdbVoteCount: 30000,
      ratedLogCount: 7,
    });
  });

  it("uses null language and rating when TMDB has neither and no local aggregate exists", () => {
    const item = mapTmdbArchiveFilm(
      tmdbFilm({ original_language: "  ", vote_average: 0, vote_count: 0, genre_ids: [] }),
      genreById,
      undefined,
    );

    expect(item.languageCode).toBeNull();
    expect(item.tmdbRatingOutOfTen).toBeNull();
    expect(item.genres).toEqual([]);
    expect(item.primaryGenre).toBeNull();
  });
});
