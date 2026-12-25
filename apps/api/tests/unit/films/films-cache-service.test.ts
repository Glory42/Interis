import { beforeEach, describe, expect, it, mock } from "bun:test";
import * as RealFilms from "../../../src/infrastructure/tmdb/films";
import * as RealFilmsRepositoryModule from "../../../src/modules/films/repositories/films.repository";
import * as RealMediaTranslationServiceModule from "../../../src/modules/media/services/media-translation.service";

const getFilmDetailsMock = mock(() => Promise.resolve<unknown>(null));
const getFilmDirectorMock = mock(() => Promise.resolve<string | null>(null));
const findByTmdbIdMock = mock(() => Promise.resolve<unknown>(null));
const upsertCachedFilmMock = mock(() => Promise.resolve<unknown>(null));
const hasTranslationsMock = mock(() => Promise.resolve(true));
const ensureTranslationsMock = mock(() => Promise.resolve(0));
const refreshTranslationsMock = mock(() => Promise.resolve(0));

// Spread the real module's exports rather than replacing the module
// wholesale - `bun test tests/unit` runs every file in one process, and
// other files import other named exports (e.g. searchMovieByTitleAndYear)
// from these same module paths. A bare replacement here would silently
// break them.
mock.module("../../../src/infrastructure/tmdb/films", () => ({
  ...RealFilms,
  getFilmDetails: getFilmDetailsMock,
  getFilmDirector: getFilmDirectorMock,
}));

mock.module("../../../src/modules/films/repositories/films.repository", () => ({
  ...RealFilmsRepositoryModule,
  FilmsRepository: {
    ...RealFilmsRepositoryModule.FilmsRepository,
    findByTmdbId: findByTmdbIdMock,
    upsertCachedMovie: upsertCachedFilmMock,
  },
}));

mock.module("../../../src/modules/media/services/media-translation.service", () => ({
  ...RealMediaTranslationServiceModule,
  MediaTranslationService: {
    ...RealMediaTranslationServiceModule.MediaTranslationService,
    hasTranslations: hasTranslationsMock,
    ensureTranslations: ensureTranslationsMock,
    refreshTranslations: refreshTranslationsMock,
  },
}));

const { FilmsCacheService } = await import(
  "../../../src/modules/films/services/films-cache.service"
);

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const tmdbDetail = {
  id: 550,
  title: "Fight Club",
  original_title: "Fight Club",
  poster_path: "/poster.jpg",
  backdrop_path: "/backdrop.jpg",
  release_date: "1999-10-15",
  runtime: 139,
  overview: "An insomniac office worker...",
  tagline: "Mischief. Mayhem. Soap.",
  genres: [{ id: 18, name: "Drama" }],
  translations: {
    tr: { title: "Dövüş Kulübü", overview: "Türkçe özet", tagline: "Türkçe slogan" },
  },
};

const buildFilmRow = (overrides: Partial<Record<string, unknown>> = {}) => ({
  id: 1,
  tmdbId: 550,
  title: "Fight Club",
  originalTitle: "Fight Club",
  posterPath: "/poster.jpg",
  backdropPath: "/backdrop.jpg",
  releaseDate: "1999-10-15",
  releaseYear: 1999,
  director: "David Fincher",
  runtime: 139,
  overview: "An insomniac office worker...",
  tagline: "Mischief. Mayhem. Soap.",
  genres: [{ id: 18, name: "Drama" }],
  cachedAt: new Date(),
  ...overrides,
});

describe("FilmsCacheService.findOrCreate (unit)", () => {
  const resetMocks = () => {
    getFilmDetailsMock.mockReset();
    getFilmDirectorMock.mockReset();
    findByTmdbIdMock.mockReset();
    upsertCachedFilmMock.mockReset();
    hasTranslationsMock.mockReset();
    hasTranslationsMock.mockResolvedValue(true);
    ensureTranslationsMock.mockReset();
    ensureTranslationsMock.mockResolvedValue(1);
    refreshTranslationsMock.mockReset();
    refreshTranslationsMock.mockResolvedValue(1);
  };

  beforeEach(resetMocks);

  it("returns the cached row without calling TMDB when it is fresh", async () => {
    const freshRow = buildFilmRow();
    findByTmdbIdMock.mockResolvedValueOnce(freshRow);

    const result = await FilmsCacheService.findOrCreate(550);

    expect(result).toBe(freshRow);
    expect(getFilmDetailsMock).not.toHaveBeenCalled();
    expect(hasTranslationsMock).toHaveBeenCalledWith("movie", 550);
    expect(ensureTranslationsMock).not.toHaveBeenCalled();
  });

  it("fetches and stores missing overlays for a fresh cached row on a write path", async () => {
    const freshRow = buildFilmRow();
    findByTmdbIdMock.mockResolvedValueOnce(freshRow);
    hasTranslationsMock.mockResolvedValueOnce(false);
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);

    const result = await FilmsCacheService.findOrCreate(550);

    expect(result).toBe(freshRow);
    expect(getFilmDetailsMock).toHaveBeenCalledTimes(1);
    expect(ensureTranslationsMock).toHaveBeenCalledWith("movie", 550, tmdbDetail.translations);
    expect(upsertCachedFilmMock).not.toHaveBeenCalled();
  });

  it("still returns the fresh row when the overlay fetch or save fails", async () => {
    const freshRow = buildFilmRow();
    findByTmdbIdMock.mockResolvedValueOnce(freshRow);
    hasTranslationsMock.mockResolvedValueOnce(false);
    getFilmDetailsMock.mockRejectedValueOnce(new Error("TMDB down"));

    const fetchedFail = await FilmsCacheService.findOrCreate(550);
    expect(fetchedFail).toBe(freshRow);
    expect(ensureTranslationsMock).not.toHaveBeenCalled();

    findByTmdbIdMock.mockResolvedValueOnce(freshRow);
    hasTranslationsMock.mockResolvedValueOnce(false);
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);
    ensureTranslationsMock.mockRejectedValueOnce(new Error("translation write failed"));

    const saveFail = await FilmsCacheService.findOrCreate(550);
    expect(saveFail).toBe(freshRow);
  });

  it("refetches and re-caches when the row is older than the 7-day TTL", async () => {
    const staleRow = buildFilmRow({
      title: "Old Title",
      cachedAt: new Date(Date.now() - 8 * ONE_DAY_MS),
    });
    const refreshedRow = buildFilmRow();
    findByTmdbIdMock.mockResolvedValueOnce(staleRow);
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);
    getFilmDirectorMock.mockResolvedValueOnce("David Fincher");
    upsertCachedFilmMock.mockResolvedValueOnce(refreshedRow);

    const result = await FilmsCacheService.findOrCreate(550);

    expect(getFilmDetailsMock).toHaveBeenCalledTimes(1);
    expect(upsertCachedFilmMock).toHaveBeenCalledTimes(1);
    expect(refreshTranslationsMock).toHaveBeenCalledWith(
      "movie",
      550,
      tmdbDetail.translations,
    );
    expect(result).toBe(refreshedRow);
  });

  it("falls back to the stale cached row when TMDB is unreachable", async () => {
    const staleRow = buildFilmRow({
      title: "Old Title",
      cachedAt: new Date(Date.now() - 8 * ONE_DAY_MS),
    });
    findByTmdbIdMock.mockResolvedValueOnce(staleRow);
    getFilmDetailsMock.mockImplementationOnce(() => Promise.reject(new Error("network down")));

    const result = await FilmsCacheService.findOrCreate(550);

    expect(result).toBe(staleRow);
    expect(upsertCachedFilmMock).not.toHaveBeenCalled();
  });

  it("throws NotFoundError when there is no cache and TMDB is unreachable", async () => {
    findByTmdbIdMock.mockResolvedValueOnce(null);
    getFilmDetailsMock.mockImplementationOnce(() => Promise.reject(new Error("network down")));

    await expect(FilmsCacheService.findOrCreate(550)).rejects.toThrow("Movie not found");
    expect(upsertCachedFilmMock).not.toHaveBeenCalled();
  });

  it("caches a newly-seen movie when there is no existing row", async () => {
    const newRow = buildFilmRow({ id: 2 });
    findByTmdbIdMock.mockResolvedValueOnce(null);
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);
    getFilmDirectorMock.mockResolvedValueOnce("David Fincher");
    upsertCachedFilmMock.mockResolvedValueOnce(newRow);

    const result = await FilmsCacheService.findOrCreate(550);

    expect(result).toBe(newRow);
    expect(upsertCachedFilmMock).toHaveBeenCalledWith(
      expect.objectContaining({ tmdbId: 550, director: "David Fincher" }),
    );
    expect(refreshTranslationsMock).toHaveBeenCalledWith(
      "movie",
      550,
      tmdbDetail.translations,
    );
  });
});

describe("FilmsCacheService.refreshForAdmin (unit)", () => {
  const resetMocks = () => {
    getFilmDetailsMock.mockReset();
    getFilmDirectorMock.mockReset();
    findByTmdbIdMock.mockReset();
    upsertCachedFilmMock.mockReset();
    hasTranslationsMock.mockReset();
    hasTranslationsMock.mockResolvedValue(true);
    ensureTranslationsMock.mockReset();
    ensureTranslationsMock.mockResolvedValue(1);
    refreshTranslationsMock.mockReset();
    refreshTranslationsMock.mockResolvedValue(1);
  };

  beforeEach(resetMocks);

  it("always refetches from TMDB, bypassing the TTL and cache lookup entirely", async () => {
    const refreshedRow = buildFilmRow();
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);
    getFilmDirectorMock.mockResolvedValueOnce("David Fincher");
    upsertCachedFilmMock.mockResolvedValueOnce(refreshedRow);

    const result = await FilmsCacheService.refreshForAdmin(550);

    expect(findByTmdbIdMock).not.toHaveBeenCalled();
    expect(getFilmDetailsMock).toHaveBeenCalledTimes(1);
    expect(refreshTranslationsMock).toHaveBeenCalledWith(
      "movie",
      550,
      tmdbDetail.translations,
    );
    expect(result).toBe(refreshedRow);
  });

  it("keeps the canonical refresh when storing overlays fails", async () => {
    const refreshedRow = buildFilmRow();
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);
    getFilmDirectorMock.mockResolvedValueOnce("David Fincher");
    upsertCachedFilmMock.mockResolvedValueOnce(refreshedRow);
    refreshTranslationsMock.mockRejectedValueOnce(new Error("translation write failed"));

    const result = await FilmsCacheService.refreshForAdmin(550);

    expect(result).toBe(refreshedRow);
  });

  it("propagates the error instead of falling back when TMDB fails", async () => {
    getFilmDetailsMock.mockImplementationOnce(() => Promise.reject(new Error("network down")));

    await expect(FilmsCacheService.refreshForAdmin(550)).rejects.toThrow("network down");
    expect(upsertCachedFilmMock).not.toHaveBeenCalled();
  });
});

describe("FilmsCacheService.findForRead (unit)", () => {
  const resetMocks = () => {
    getFilmDetailsMock.mockReset();
    getFilmDirectorMock.mockReset();
    findByTmdbIdMock.mockReset();
    upsertCachedFilmMock.mockReset();
    hasTranslationsMock.mockReset();
    hasTranslationsMock.mockResolvedValue(true);
    ensureTranslationsMock.mockReset();
    ensureTranslationsMock.mockResolvedValue(1);
    refreshTranslationsMock.mockReset();
    refreshTranslationsMock.mockResolvedValue(1);
  };

  beforeEach(resetMocks);

  it("returns an unsaved row for an uncached movie without inserting it", async () => {
    findByTmdbIdMock.mockResolvedValueOnce(null);
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);
    getFilmDirectorMock.mockResolvedValueOnce("David Fincher");

    const result = await FilmsCacheService.findForRead(550);

    expect(result).toMatchObject({ id: 0, tmdbId: 550, title: "Fight Club", director: "David Fincher" });
    expect(upsertCachedFilmMock).not.toHaveBeenCalled();
    expect(refreshTranslationsMock).not.toHaveBeenCalled();
    expect(ensureTranslationsMock).not.toHaveBeenCalled();
  });

  it("skips the write when a stale row's TMDB data is unchanged", async () => {
    const staleRow = buildFilmRow({ cachedAt: new Date(Date.now() - 8 * ONE_DAY_MS) });
    findByTmdbIdMock.mockResolvedValueOnce(staleRow);
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);
    // A transient director-lookup miss must not count as a change.
    getFilmDirectorMock.mockResolvedValueOnce(null);

    const result = await FilmsCacheService.findForRead(550);

    expect(result).toBe(staleRow);
    expect(upsertCachedFilmMock).not.toHaveBeenCalled();
  });

  it("rewrites a stale row when TMDB data changed", async () => {
    const staleRow = buildFilmRow({
      title: "Old Title",
      cachedAt: new Date(Date.now() - 8 * ONE_DAY_MS),
    });
    const refreshedRow = buildFilmRow();
    findByTmdbIdMock.mockResolvedValueOnce(staleRow);
    getFilmDetailsMock.mockResolvedValueOnce(tmdbDetail);
    getFilmDirectorMock.mockResolvedValueOnce("David Fincher");
    upsertCachedFilmMock.mockResolvedValueOnce(refreshedRow);

    const result = await FilmsCacheService.findForRead(550);

    expect(result).toBe(refreshedRow);
    expect(upsertCachedFilmMock).toHaveBeenCalledTimes(1);
    expect(refreshTranslationsMock).not.toHaveBeenCalled();
    expect(ensureTranslationsMock).not.toHaveBeenCalled();
  });
});
