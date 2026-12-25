import { describe, expect, it } from "vitest";
import {
  filmArchiveResponseSchema,
  filmDetailResponseSchema,
  filmLogsResponseSchema,
  filmSearchResponseSchema,
} from "@/features/films/api/schemas";

const archiveResponse = {
  totalCount: 1,
  filteredCount: 1,
  selectedGenre: null,
  selectedLanguage: null,
  selectedSort: "trending",
  selectedPeriod: "all_time",
  featuredMovie: {
    tmdbId: 550,
    title: "Fight Club",
    posterPath: null,
    backdropPath: null,
    releaseDate: "1999-10-15",
    releaseYear: 1999,
    director: "David Fincher",
  },
  availableGenres: [],
  page: 1,
  limit: 30,
  hasMore: false,
  nextPage: null,
  items: [
    {
      tmdbId: 550,
      title: "Fight Club",
      posterPath: null,
      backdropPath: null,
      releaseDate: "1999-10-15",
      releaseYear: 1999,
      director: "David Fincher",
      languageCode: "en",
      genres: [{ id: 18, name: "Drama" }],
      primaryGenre: "Drama",
      logCount: 0,
      avgRatingOutOfTen: null,
      tmdbRatingOutOfTen: 8.4,
      ratedLogCount: 0,
      viewerHasLogged: false,
      viewerWatchlisted: false,
    },
  ],
};

const detailResponse = {
  movie: {
    id: 1,
    tmdbId: 550,
    title: "Fight Club",
    originalTitle: "Fight Club",
    posterPath: null,
    backdropPath: null,
    releaseDate: "1999-10-15",
    releaseYear: 1999,
    director: "David Fincher",
    directors: [],
    cast: [],
    runtime: 139,
    overview: null,
    tagline: null,
    genres: [{ id: 18, name: "Drama" }],
    languageCode: "en",
    productionCountries: [],
    budget: null,
    revenue: null,
    globalRating: 7.4,
    globalRatingVoteCount: 100,
  },
  logsCount: 0,
  reviewCount: 0,
  userRating: null,
  reviewsSort: "popular",
  reviews: [],
  reviewsPage: 1,
  reviewsLimit: 10,
  reviewsHasMore: false,
  ratingBreakdown: { totalRatedReviews: 0, averageRating: null, buckets: [] },
  similar: [{ tmdbId: 680, title: "Pulp Fiction", posterPath: null, releaseYear: 1994 }],
};

describe("films API translationFallback schema support", () => {
  it("defaults translationFallback to false for old archive, search and detail fixtures", () => {
    const archive = filmArchiveResponseSchema.parse(archiveResponse);
    expect(archive.featuredMovie?.translationFallback).toBe(false);
    expect(archive.items[0]?.translationFallback).toBe(false);

    const detail = filmDetailResponseSchema.parse(detailResponse);
    expect(detail.movie.translationFallback).toBe(false);
    expect(detail.similar[0]?.translationFallback).toBe(false);

    const search = filmSearchResponseSchema.parse([
      {
        id: 550,
        title: "Fight Club",
        poster_path: null,
        release_date: "1999-10-15",
        overview: "",
      },
    ]);
    expect(search[0]?.translationFallback).toBe(false);

    const logs = filmLogsResponseSchema.parse([
      {
        diaryEntryId: "entry-1",
        watchedDate: "2026-01-15",
        rating: 8,
        rewatch: false,
        createdAt: "2026-01-15T00:00:00.000Z",
        username: "cinefan",
        userDisplayName: "Cinefan",
        avatarUrl: null,
        reviewContent: null,
        reviewContainsSpoilers: null,
        reviewUpdatedAt: null,
      },
    ]);
    expect(logs[0]?.translationFallback).toBe(false);
  });

  it("exposes translationFallback when localized payloads include it", () => {
    const archive = filmArchiveResponseSchema.parse({
      ...archiveResponse,
      featuredMovie: { ...archiveResponse.featuredMovie, translationFallback: true },
      items: [{ ...archiveResponse.items[0], translationFallback: true }],
    });
    expect(archive.featuredMovie?.translationFallback).toBe(true);
    expect(archive.items[0]?.translationFallback).toBe(true);

    const detail = filmDetailResponseSchema.parse({
      ...detailResponse,
      movie: { ...detailResponse.movie, translationFallback: true },
      similar: [{ ...detailResponse.similar[0], translationFallback: true }],
    });
    expect(detail.movie.translationFallback).toBe(true);
    expect(detail.similar[0]?.translationFallback).toBe(true);

    const search = filmSearchResponseSchema.parse([
      {
        id: 550,
        title: "Dövüş Kulübü",
        poster_path: null,
        release_date: "1999-10-15",
        overview: "",
        translationFallback: true,
      },
    ]);
    expect(search[0]?.translationFallback).toBe(true);

    const logs = filmLogsResponseSchema.parse([
      {
        diaryEntryId: "entry-1",
        watchedDate: "2026-01-15",
        rating: 8,
        rewatch: false,
        createdAt: "2026-01-15T00:00:00.000Z",
        username: "cinefan",
        userDisplayName: "Cinefan",
        avatarUrl: null,
        reviewContent: null,
        reviewContainsSpoilers: null,
        reviewUpdatedAt: null,
        translationFallback: true,
      },
    ]);
    expect(logs[0]?.translationFallback).toBe(true);
  });
});
