import { describe, expect, it } from "bun:test";
import {
  currentlyWatchingSeriesSchema,
  diaryItemSchema,
  filmDetailResponseSchema,
  reviewDetailSchema,
  seriesDetailResponseSchema,
  upNextItemSchema,
} from "@interis/contracts";

describe("nested additive translationFallback contract fields", () => {
  it("defaults fallback flags on diary, review, detail, episode and currently-watching payloads", () => {
    const diary = diaryItemSchema.parse({
      id: "diary-1",
      mediaType: "movie",
      watchedDate: "2020-01-01",
      rating: null,
      rewatch: false,
      liked: false,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      media: {
        tmdbId: 101,
        title: "Film",
        posterPath: null,
        releaseYear: 2020,
      },
      review: null,
    });
    expect(diary.media.translationFallback).toBe(false);

    const watchedDiary = diaryItemSchema.parse({
      id: "diary-2",
      mediaType: "movie",
      watchedDate: "2020-01-01",
      rating: null,
      rewatch: false,
      liked: false,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      media: {
        tmdbId: 101,
        title: "Film",
        posterPath: null,
        releaseYear: 2020,
        translationFallback: true,
      },
      review: null,
    });
    expect(watchedDiary.media.translationFallback).toBe(true);

    const watching = currentlyWatchingSeriesSchema.parse({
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
      currentEpisode: { seasonNumber: 1, episodeNumber: 3, name: "Episode 3" },
    });
    expect(watching.translationFallback).toBe(false);
    expect(watching.currentEpisode?.translationFallback).toBe(false);

    const review = reviewDetailSchema.parse({
      id: "review-1",
      mediaType: "movie",
      content: "Great",
      containsSpoilers: false,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      rating: null,
      author: {
        id: "user-1",
        username: "user",
        displayUsername: null,
        avatarUrl: null,
      },
      media: {
        tmdbId: 101,
        title: "Film",
        posterPath: null,
        releaseYear: 2020,
        genres: [],
        director: null,
        creator: null,
      },
      engagement: { likeCount: 0, commentCount: 0, viewerHasLiked: null },
    });
    expect(review.media.translationFallback).toBe(false);

    const detail = filmDetailResponseSchema.parse({
      movie: {
        id: 1,
        tmdbId: 101,
        title: "Film",
        originalTitle: "Film",
        posterPath: null,
        backdropPath: null,
        releaseDate: null,
        releaseYear: 2020,
        director: null,
        runtime: 100,
        overview: null,
        tagline: null,
        genres: [],
        languageCode: "en",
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
      similar: [
        { tmdbId: 102, title: "Similar", posterPath: null, releaseYear: 2021 },
      ],
    });
    expect(detail.movie.translationFallback).toBe(false);
    expect(detail.similar[0]?.translationFallback).toBe(false);

    const seriesDetail = seriesDetailResponseSchema.parse({
      series: {
        id: 2,
        tmdbId: 202,
        title: "Series",
        originalTitle: "Series",
        posterPath: null,
        backdropPath: null,
        firstAirDate: null,
        firstAirYear: 2020,
        creator: null,
        network: null,
        numberOfSeasons: 1,
        numberOfEpisodes: 10,
        status: null,
        overview: null,
        genres: [],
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
      similar: [
        { tmdbId: 203, title: "Similar Series", posterPath: null, firstAirYear: 2021 },
      ],
    });
    expect(seriesDetail.series.translationFallback).toBe(false);
    expect(seriesDetail.similar[0]?.translationFallback).toBe(false);

    const upNext = upNextItemSchema.parse({
      series: {
        tmdbId: 202,
        title: "Series",
        posterPath: null,
        backdropPath: null,
      },
      episode: {
        seasonNumber: 1,
        episodeNumber: 3,
        name: "Episode 3",
        stillPath: null,
        airDate: null,
        runtime: null,
      },
      seasonEpisodeCount: 10,
      watchedEpisodesCount: 2,
      numberOfEpisodes: 10,
      lastWatchedAt: null,
      newEpisodesCount: 0,
    });
    expect(upNext.series.translationFallback).toBe(false);
    expect(upNext.episode.translationFallback).toBe(false);
  });
});

describe("nested translationFallback true pass-through", () => {
  it("preserves true on film/series detail metadata, similar items and up-next rows", () => {
    const film = filmDetailResponseSchema.parse({
      movie: {
        id: 1,
        tmdbId: 101,
        title: "Film",
        originalTitle: "Film",
        posterPath: null,
        backdropPath: null,
        releaseDate: null,
        releaseYear: 2020,
        director: null,
        runtime: 100,
        overview: null,
        tagline: null,
        genres: [],
        languageCode: "en",
        translationFallback: true,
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
      similar: [
        {
          tmdbId: 102,
          title: "Similar",
          posterPath: null,
          releaseYear: 2021,
          translationFallback: true,
        },
      ],
    });
    expect(film.movie.translationFallback).toBe(true);
    expect(film.similar[0]?.translationFallback).toBe(true);

    const series = seriesDetailResponseSchema.parse({
      series: {
        id: 2,
        tmdbId: 202,
        title: "Series",
        originalTitle: "Series",
        posterPath: null,
        backdropPath: null,
        firstAirDate: null,
        firstAirYear: 2020,
        creator: null,
        network: null,
        numberOfSeasons: 1,
        numberOfEpisodes: 10,
        status: null,
        overview: null,
        genres: [],
        translationFallback: true,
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
      similar: [
        {
          tmdbId: 203,
          title: "Similar Series",
          posterPath: null,
          firstAirYear: 2021,
          translationFallback: true,
        },
      ],
    });
    expect(series.series.translationFallback).toBe(true);
    expect(series.similar[0]?.translationFallback).toBe(true);

    const upNext = upNextItemSchema.parse({
      series: {
        tmdbId: 202,
        title: "Series",
        posterPath: null,
        backdropPath: null,
        translationFallback: true,
      },
      episode: {
        seasonNumber: 1,
        episodeNumber: 3,
        name: "Episode 3",
        stillPath: null,
        airDate: null,
        runtime: null,
        translationFallback: true,
      },
      seasonEpisodeCount: 10,
      watchedEpisodesCount: 2,
      numberOfEpisodes: 10,
      lastWatchedAt: null,
      newEpisodesCount: 0,
    });
    expect(upNext.series.translationFallback).toBe(true);
    expect(upNext.episode.translationFallback).toBe(true);
  });
});
