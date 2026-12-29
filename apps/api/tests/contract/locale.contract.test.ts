import { describe, expect, it } from "bun:test";
import { z } from "zod";
import {
  DEFAULT_LOCALE,
  LOCALES,
  currentlyWatchingSeriesSchema,
  feedMovieSchema,
  filmArchiveFeaturedFilmSchema,
  filmArchiveItemSchema,
  filmSchema,
  likedReviewSchema,
  listItemSchema,
  localeSchema,
  localeUpdateResponseSchema,
  meProfileSchema,
  normalizeLocale,
  seriesArchiveFeaturedItemSchema,
  seriesArchiveItemSchema,
  tmdbSearchFilmSchema,
  topPickItemSchema,
  trendingFilmSchema,
  unifiedSearchResultSchema,
  updateLocaleInputSchema,
  userInteractionFilmSchema,
  userReviewSchema,
  interisWrapTitleSchema,
} from "@interis/contracts";

const expectDirectFallback = (
  schema: z.ZodType,
  base: Record<string, unknown>,
): void => {
  const without = schema.parse(base) as { translationFallback?: unknown };
  expect(without.translationFallback).toBe(false);
  const withFallback = schema.parse({ ...base, translationFallback: true }) as {
    translationFallback?: unknown;
  };
  expect(withFallback.translationFallback).toBe(true);
};

const filmBase = {
  id: 1,
  tmdbId: 101,
  title: "Film",
  originalTitle: "Film",
  posterPath: null,
  backdropPath: null,
  releaseYear: 2020,
  runtime: 100,
  overview: "Overview",
  tagline: null,
  cachedAt: "2026-01-01T00:00:00.000Z",
};

const archiveFilmBase = {
  tmdbId: 101,
  title: "Film",
  posterPath: null,
  backdropPath: null,
  releaseDate: "2020-01-01",
  releaseYear: 2020,
  director: null,
  languageCode: "en",
  genres: [{ id: 1, name: "Drama" }],
  primaryGenre: "Drama",
  logCount: 0,
  avgRatingOutOfTen: null,
  tmdbRatingOutOfTen: null,
  tmdbVoteCount: null,
  ratedLogCount: 0,
  viewerHasLogged: false,
  viewerWatchlisted: false,
};

const archiveSeriesBase = {
  tmdbId: 202,
  title: "Series",
  posterPath: null,
  backdropPath: null,
  firstAirDate: "2020-01-01",
  firstAirYear: 2020,
  creator: null,
  network: null,
  languageCode: "en",
  genres: [{ id: 2, name: "Comedy" }],
  primaryGenre: "Comedy",
  logCount: 0,
  avgRatingOutOfTen: null,
  tmdbRatingOutOfTen: null,
  tmdbVoteCount: null,
  ratedLogCount: 0,
  numberOfEpisodes: 10,
  viewerHasLogged: false,
  viewerWatchlisted: false,
  viewerFullyWatched: false,
  viewerHasProgress: false,
};

describe("locale contract primitives", () => {
  it("exposes only the supported locales", () => {
    expect(LOCALES).toEqual(["en", "tr"]);
    expect(DEFAULT_LOCALE).toBe("en");
    expect(localeSchema.parse("en")).toBe("en");
    expect(localeSchema.parse("tr")).toBe("tr");
    expect(localeSchema.safeParse("de").success).toBe(false);
  });

  it("normalizes BCP-47-style tags and rejects anything unsupported", () => {
    expect(normalizeLocale("tr")).toBe("tr");
    expect(normalizeLocale("tr-TR")).toBe("tr");
    expect(normalizeLocale("tr_TR")).toBe("tr");
    expect(normalizeLocale("TR")).toBe("tr");
    expect(normalizeLocale("en-US")).toBe("en");
    expect(normalizeLocale("EN")).toBe("en");
    expect(normalizeLocale("de-DE")).toBe("en");
    expect(normalizeLocale("")).toBe("en");
    expect(normalizeLocale(undefined)).toBe("en");
    expect(normalizeLocale(null)).toBe("en");
    expect(normalizeLocale(42)).toBe("en");
  });

  it("validates the profile locale update payload and response", () => {
    expect(updateLocaleInputSchema.parse({ locale: "tr" })).toEqual({ locale: "tr" });
    expect(updateLocaleInputSchema.parse({ locale: "en" })).toEqual({ locale: "en" });
    expect(updateLocaleInputSchema.safeParse({ locale: "de" }).success).toBe(false);
    expect(updateLocaleInputSchema.safeParse({}).success).toBe(false);
    expect(updateLocaleInputSchema.safeParse({ locale: null }).success).toBe(false);
    expect(localeUpdateResponseSchema.parse({ locale: "tr" })).toEqual({ locale: "tr" });
  });

  it("accepts nullable/absent profile locale and rejects unsupported values", () => {
    const base = {
      id: "user-1",
      email: "user@example.com",
      username: "user",
      isAdmin: false,
      hasSecurityQuestion: false,
    };
    expect(meProfileSchema.parse(base).locale).toBeUndefined();
    expect(meProfileSchema.parse({ ...base, locale: null }).locale).toBeNull();
    expect(meProfileSchema.parse({ ...base, locale: "tr" }).locale).toBe("tr");
    expect(meProfileSchema.safeParse({ ...base, locale: "de" }).success).toBe(false);
  });
});

describe("additive translationFallback contract fields", () => {
  it("defaults to false and preserves true on top-level media schemas", () => {
    expectDirectFallback(tmdbSearchFilmSchema, {
      id: 101,
      title: "Film",
      poster_path: null,
      release_date: "2020-01-01",
      overview: "Overview",
    });
    expectDirectFallback(filmSchema, filmBase);
    expectDirectFallback(filmArchiveFeaturedFilmSchema, {
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      backdropPath: null,
      releaseDate: "2020-01-01",
      releaseYear: 2020,
      director: null,
    });
    expectDirectFallback(filmArchiveItemSchema, archiveFilmBase);
    expectDirectFallback(seriesArchiveFeaturedItemSchema, {
      tmdbId: 202,
      title: "Series",
      posterPath: null,
      backdropPath: null,
      firstAirDate: "2020-01-01",
      firstAirYear: 2020,
      creator: null,
      network: null,
    });
    expectDirectFallback(seriesArchiveItemSchema, archiveSeriesBase);
    expectDirectFallback(unifiedSearchResultSchema, {
      mediaType: "movie",
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      releaseDate: "2020-01-01",
      popularity: 12.5,
    });
    expectDirectFallback(likedReviewSchema, {
      id: "rev-1",
      content: "Great",
      containsSpoilers: false,
      createdAt: "2026-01-01T00:00:00.000Z",
      likedAt: "2026-01-02T00:00:00.000Z",
      mediaType: "movie",
      reviewerUsername: "user",
      mediaTitle: "Film",
      mediaPosterPath: null,
      mediaTmdbId: 101,
      mediaReleaseYear: 2020,
    });
    expectDirectFallback(userReviewSchema, {
      id: "rev-1",
      content: "Great",
      containsSpoilers: false,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      releaseYear: 2020,
    });
    expectDirectFallback(userInteractionFilmSchema, {
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      releaseYear: 2020,
      runtime: 100,
      genres: null,
      lastInteractionAt: "2026-01-01T00:00:00.000Z",
    });
    expectDirectFallback(currentlyWatchingSeriesSchema, {
      tmdbId: 202,
      title: "Series",
      posterPath: null,
      backdropPath: null,
      firstAirYear: 2020,
      numberOfSeasons: 1,
      numberOfEpisodes: 10,
      watchedEpisodesCount: 2,
      progressPercent: 20,
      lastWatchedAt: "2026-01-01T00:00:00.000Z",
      currentEpisode: {
        seasonNumber: 1,
        episodeNumber: 3,
        name: "Episode 3",
      },
    });
    expectDirectFallback(feedMovieSchema, {
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      releaseYear: 2020,
    });
    expectDirectFallback(trendingFilmSchema, {
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      releaseYear: 2020,
    });
    expectDirectFallback(listItemSchema, {
      id: "entry-1",
      position: 1,
      itemType: "movie",
      note: null,
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      releaseYear: 2020,
    });
    expectDirectFallback(interisWrapTitleSchema, {
      mediaType: "movie",
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      backdropPath: null,
      releaseYear: 2020,
    });
    expectDirectFallback(topPickItemSchema, {
      slot: 1,
      mediaType: "movie",
      mediaSource: "tmdb",
      mediaSourceId: "101",
      entityId: null,
      tmdbId: 101,
      title: "Film",
      posterPath: null,
      releaseYear: 2020,
    });
  });

});
