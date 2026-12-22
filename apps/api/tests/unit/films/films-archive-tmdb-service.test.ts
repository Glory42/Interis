import { beforeEach, describe, expect, it, mock } from "bun:test";
import * as RealTmdbFilms from "../../../src/infrastructure/tmdb/films";
import * as RealFilmsRepositoryModule from "../../../src/modules/films/repositories/films.repository";
import type { FilmsArchiveQueryInput } from "../../../src/modules/films/services/archive/films-archive.types";

type DiscoverInput = {
  page?: number;
  limit?: number;
  genreId?: number;
  languageCode?: string;
  releaseDateGte?: string;
  releaseDateLte?: string;
  minVoteCount?: number;
  sortBy?: string;
};

const discoverFilmsMock = mock((_input: DiscoverInput) => Promise.resolve<unknown>(null));
const getFilmGenresMock = mock(() => Promise.resolve<unknown>(null));
const getTrendingFilmsPageMock = mock(() => Promise.resolve<unknown>(null));
const getFilmDirectorMock = mock(() => Promise.resolve<string | null>(null));
const getLocalArchiveAggregateRowsMock = mock(() => Promise.resolve<unknown[]>([]));
const getViewerLoggedTmdbIdsMock = mock(() => Promise.resolve<number[]>([]));
const getViewerWatchlistedTmdbIdsMock = mock(() => Promise.resolve<number[]>([]));
const updateDirectorByTmdbIdMock = mock(() => Promise.resolve());

mock.module("../../../src/infrastructure/tmdb/films", () => ({
  ...RealTmdbFilms,
  discoverFilms: discoverFilmsMock,
  getFilmGenres: getFilmGenresMock,
  getTrendingFilmsPage: getTrendingFilmsPageMock,
  getFilmDirector: getFilmDirectorMock,
}));

mock.module("../../../src/modules/films/repositories/films.repository", () => ({
  ...RealFilmsRepositoryModule,
  FilmsRepository: {
    ...RealFilmsRepositoryModule.FilmsRepository,
    getLocalArchiveAggregateRowsByTmdbIds: getLocalArchiveAggregateRowsMock,
    getViewerLoggedTmdbIds: getViewerLoggedTmdbIdsMock,
    getViewerWatchlistedTmdbIds: getViewerWatchlistedTmdbIdsMock,
    updateDirectorByTmdbId: updateDirectorByTmdbIdMock,
  },
}));

const { getArchiveFromTmdbCatalog } = await import(
  "../../../src/modules/films/services/archive/films-archive-tmdb.service"
);

const genres = [
  { id: 18, name: "Drama" },
  { id: 28, name: "Action" },
];

const movie = (id: number, overrides: Record<string, unknown> = {}) => ({
  id,
  title: `Film ${id}`,
  poster_path: `/poster-${id}.jpg`,
  backdrop_path: null,
  release_date: "2020-01-01",
  original_language: "en",
  vote_average: 8,
  vote_count: 1000,
  overview: "",
  genre_ids: [18],
  popularity: 10,
  ...overrides,
});

const baseInput = (overrides: Partial<FilmsArchiveQueryInput> = {}): FilmsArchiveQueryInput => ({
  selectedGenre: null,
  selectedLanguage: null,
  selectedPeriod: "all_time",
  sortBy: "release_desc",
  page: 1,
  limit: 20,
  viewerUserId: null,
  ...overrides,
});

describe("getArchiveFromTmdbCatalog", () => {
  beforeEach(() => {
    discoverFilmsMock.mockReset();
    getFilmGenresMock.mockReset();
    getTrendingFilmsPageMock.mockReset();
    getFilmDirectorMock.mockReset();
    getLocalArchiveAggregateRowsMock.mockReset();
    getViewerLoggedTmdbIdsMock.mockReset();
    getViewerWatchlistedTmdbIdsMock.mockReset();
    updateDirectorByTmdbIdMock.mockReset();
    getFilmGenresMock.mockResolvedValue(genres);
    getLocalArchiveAggregateRowsMock.mockResolvedValue([]);
    getViewerLoggedTmdbIdsMock.mockResolvedValue([]);
    getViewerWatchlistedTmdbIdsMock.mockResolvedValue([]);
    getFilmDirectorMock.mockResolvedValue(null);
    updateDirectorByTmdbIdMock.mockResolvedValue(undefined);
  });

  it("returns an empty page without touching TMDB discover when the genre is unknown", async () => {
    const result = await getArchiveFromTmdbCatalog(baseInput({ selectedGenre: "Not A Genre" }));

    expect(discoverFilmsMock).not.toHaveBeenCalled();
    expect(getTrendingFilmsPageMock).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      totalCount: 0,
      filteredCount: 0,
      selectedGenre: "Not A Genre",
      featuredMovie: null,
      hasMore: false,
      nextPage: null,
      items: [],
    });
    expect(result.availableGenres).toEqual([
      { id: 18, name: "Drama", count: null },
      { id: 28, name: "Action", count: null },
    ]);
  });

  it("maps the discover page, enriches missing directors, and overlays viewer state", async () => {
    discoverFilmsMock.mockResolvedValue({
      page: 1,
      totalPages: 2,
      totalResults: 2,
      results: [
        movie(1),
        movie(2, { title: "Film 2", release_date: "2019-01-01", original_language: "fr", genre_ids: [28] }),
      ],
    });
    getLocalArchiveAggregateRowsMock.mockResolvedValue([
      {
        tmdbId: 1,
        releaseDate: "2020-01-01",
        releaseYear: 2020,
        director: null,
        genres,
        logCount: 5,
        avgRatingOutOfTen: 8.5,
        ratedLogCount: 2,
      },
    ]);
    getFilmDirectorMock.mockResolvedValue("Director One");
    getViewerLoggedTmdbIdsMock.mockResolvedValue([1]);
    getViewerWatchlistedTmdbIdsMock.mockResolvedValue([2]);

    const result = await getArchiveFromTmdbCatalog(
      baseInput({ selectedGenre: "Drama", viewerUserId: "user-1" }),
    );

    expect(discoverFilmsMock).toHaveBeenCalledTimes(1);
    const discoverArgs = discoverFilmsMock.mock.calls[0]?.[0];
    expect(discoverArgs?.genreId).toBe(18);
    expect(discoverArgs?.sortBy).toBe("primary_release_date.desc");

    expect(result.selectedGenre).toBe("Drama");
    expect(result.totalCount).toBe(2);
    expect(result.filteredCount).toBe(2);
    expect(result.hasMore).toBe(true);
    expect(result.nextPage).toBe(2);
    expect(result.featuredMovie).toMatchObject({ tmdbId: 1, title: "Film 1" });
    expect(result.items).toHaveLength(2);
    expect(result.items[0]).toMatchObject({
      tmdbId: 1,
      director: "Director One",
      logCount: 5,
      avgRatingOutOfTen: 8.5,
      ratedLogCount: 2,
      viewerHasLogged: true,
      viewerWatchlisted: false,
    });
    expect(result.items[1]).toMatchObject({
      tmdbId: 2,
      languageCode: "fr",
      primaryGenre: "Action",
      viewerHasLogged: false,
      viewerWatchlisted: true,
    });
    expect(updateDirectorByTmdbIdMock).toHaveBeenCalledTimes(1);
    expect(updateDirectorByTmdbIdMock).toHaveBeenCalledWith(1, "Director One");
  });

  it("filters and paginates the trending catalog by genre without hydrating excluded titles", async () => {
    getTrendingFilmsPageMock.mockResolvedValue({
      page: 1,
      totalPages: 1,
      totalResults: 2,
      results: [movie(1), movie(2, { genre_ids: [28] })],
    });

    const result = await getArchiveFromTmdbCatalog(
      baseInput({ sortBy: "trending", selectedGenre: "drama" }),
    );

    expect(getTrendingFilmsPageMock).toHaveBeenCalledWith("week", { page: 1, limit: 20 });
    expect(result.items.map((item) => item.tmdbId)).toEqual([1]);
    expect(result.totalCount).toBe(2);
    expect(result.filteredCount).toBe(1);
    expect(result.hasMore).toBe(false);
    expect(result.nextPage).toBeNull();
  });
});
