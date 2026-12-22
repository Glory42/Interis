import { describe, expect, it } from "bun:test";
import type { TMDBDiscoverSeries, TMDBSeriesGenre } from "../../../src/infrastructure/tmdb/tv";
import {
  mapTmdbArchiveSeries,
  toArchiveItemFromLocalRow,
} from "../../../src/modules/tv/services/archive/tv-archive-mapper.helper";

const genreById = new Map<number, TMDBSeriesGenre>([
  [18, { id: 18, name: "Drama" }],
  [35, { id: 35, name: "Comedy" }],
]);

const tmdbSeries = (overrides: Partial<TMDBDiscoverSeries> = {}): TMDBDiscoverSeries => ({
  id: 1396,
  name: "Breaking Bad",
  poster_path: "/poster.jpg",
  backdrop_path: "/backdrop.jpg",
  first_air_date: "2008-01-20",
  original_language: "en",
  vote_average: 8.9,
  vote_count: 14000,
  overview: "A chemistry teacher...",
  genre_ids: [18, 999],
  popularity: 200,
  ...overrides,
});

type LocalAggregate = NonNullable<Parameters<typeof mapTmdbArchiveSeries>[2]>;

const localAggregate = (overrides: Partial<LocalAggregate> = {}): LocalAggregate =>
  ({
    tmdbId: 1396,
    firstAirDate: "2008-01-20",
    firstAirYear: 2008,
    creator: "Vince Gilligan",
    network: "AMC",
    languageCode: "en",
    genres: [{ id: 18, name: "Drama" }],
    numberOfEpisodes: 62,
    logCount: 20,
    avgRatingOutOfTen: 9.1,
    ratedLogCount: 15,
    ...overrides,
  }) as LocalAggregate;

describe("mapTmdbArchiveSeries", () => {
  it("maps TMDB fields, genres and rating without a local aggregate", () => {
    const item = mapTmdbArchiveSeries(tmdbSeries(), genreById, undefined);

    expect(item).toMatchObject({
      tmdbId: 1396,
      title: "Breaking Bad",
      firstAirDate: "2008-01-20",
      firstAirYear: 2008,
      creator: null,
      network: null,
      languageCode: "en",
      genres: [{ id: 18, name: "Drama" }],
      primaryGenre: "Drama",
      tmdbRatingOutOfTen: 8.9,
      tmdbVoteCount: 14000,
      numberOfEpisodes: null,
      logCount: 0,
      avgRatingOutOfTen: null,
      ratedLogCount: 0,
      viewerHasLogged: false,
      viewerWatchlisted: false,
      viewerFullyWatched: false,
      viewerHasProgress: false,
    });
  });

  it("prefers local aggregate metadata and falls back to local genres when TMDB genres are unknown", () => {
    const item = mapTmdbArchiveSeries(
      tmdbSeries({ genre_ids: [999], first_air_date: null, original_language: "  " }),
      genreById,
      localAggregate(),
    );

    expect(item).toMatchObject({
      firstAirDate: "2008-01-20",
      firstAirYear: 2008,
      creator: "Vince Gilligan",
      network: "AMC",
      languageCode: "en",
      genres: [{ id: 18, name: "Drama" }],
      primaryGenre: "Drama",
      numberOfEpisodes: 62,
      logCount: 20,
      avgRatingOutOfTen: 9.1,
      ratedLogCount: 15,
    });
  });

  it("returns nulls when TMDB has no language/date/votes and there is no local aggregate", () => {
    const item = mapTmdbArchiveSeries(
      tmdbSeries({ first_air_date: null, original_language: "", vote_average: 0, vote_count: 0, genre_ids: [] }),
      genreById,
      undefined,
    );

    expect(item.firstAirDate).toBeNull();
    expect(item.firstAirYear).toBeNull();
    expect(item.languageCode).toBeNull();
    expect(item.tmdbRatingOutOfTen).toBeNull();
    expect(item.genres).toEqual([]);
  });
});

describe("toArchiveItemFromLocalRow", () => {
  it("normalizes a cached local row including genres and zeroed viewer state", () => {
    const item = toArchiveItemFromLocalRow({
      tmdbId: 1396,
      title: "Breaking Bad",
      posterPath: "/poster.jpg",
      backdropPath: "/backdrop.jpg",
      firstAirDate: "2008-01-20",
      firstAirYear: 2008,
      creator: "Vince Gilligan",
      network: "AMC",
      languageCode: "en",
      genres: [{ id: 18, name: "Drama" }],
      numberOfEpisodes: 62,
      logCount: 20,
      avgRatingOutOfTen: 9.1,
      ratedLogCount: 15,
    } as unknown as Parameters<typeof toArchiveItemFromLocalRow>[0]);

    expect(item).toMatchObject({
      tmdbId: 1396,
      title: "Breaking Bad",
      creator: "Vince Gilligan",
      network: "AMC",
      genres: [{ id: 18, name: "Drama" }],
      primaryGenre: "Drama",
      numberOfEpisodes: 62,
      logCount: 20,
      avgRatingOutOfTen: 9.1,
      ratedLogCount: 15,
      tmdbRatingOutOfTen: null,
      viewerHasLogged: false,
      viewerWatchlisted: false,
      viewerFullyWatched: false,
      viewerHasProgress: false,
    });
  });
});
