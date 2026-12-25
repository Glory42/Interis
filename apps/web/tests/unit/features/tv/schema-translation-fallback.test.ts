import { describe, expect, it } from "vitest";
import {
  cachedSeriesSchema,
  seriesArchiveItemSchema,
  seriesArchiveResponseSchema,
  seriesDetailResponseSchema,
  seriesDiaryEntrySchema,
  seriesSeasonDetailSchema,
  tmdbSearchSeriesSchema,
  trendingSeriesSchema,
} from "@/features/tv/api/schemas";

const archiveItem = {
  tmdbId: 1399,
  title: "Game of Thrones",
  posterPath: null,
  backdropPath: null,
  firstAirDate: "2011-04-17",
  firstAirYear: 2011,
  creator: "David Benioff",
  network: "HBO",
  languageCode: "en",
  genres: [],
  primaryGenre: null,
  logCount: 0,
  avgRatingOutOfTen: null,
  tmdbRatingOutOfTen: null,
  ratedLogCount: 0,
  numberOfEpisodes: 73,
  viewerHasLogged: false,
  viewerWatchlisted: false,
  viewerFullyWatched: false,
  viewerHasProgress: false,
};

const detailFixture = () => ({
  series: {
    id: 1,
    tmdbId: 1399,
    title: "Game of Thrones",
    originalTitle: "Game of Thrones",
    posterPath: null,
    backdropPath: null,
    firstAirDate: "2011-04-17",
    firstAirYear: 2011,
    lastAirDate: "2019-05-19",
    creator: "David Benioff",
    creators: [],
    cast: [],
    crew: [],
    network: "HBO",
    episodeRuntime: 60,
    numberOfSeasons: 1,
    numberOfEpisodes: 10,
    status: "Ended",
    overview: null,
    tagline: null,
    languageCode: "en",
    genres: [],
    globalRating: null,
    globalRatingVoteCount: null,
    inProduction: false,
    seasons: [
      {
        id: 1,
        seasonNumber: 1,
        name: "Season 1",
        episodeCount: 10,
        airDate: null,
        posterPath: null,
        viewerInteraction: null,
      },
    ],
  },
  logsCount: 0,
  reviewCount: 0,
  userRating: null,
  reviewsSort: "popular",
  reviews: [
    {
      id: "review-1",
      content: "Great",
      containsSpoilers: false,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      watchedDate: null,
      rating: null,
      likeCount: 0,
      viewerHasLiked: false,
      author: { id: "u1", username: "fan", displayUsername: null, avatarUrl: null },
      context: { seasonNumber: 1, episodeNumber: 2, episodeName: "Episode 2" },
    },
  ],
  reviewsPage: 1,
  reviewsLimit: 10,
  reviewsHasMore: false,
  ratingBreakdown: { totalRatedReviews: 0, averageRating: null, buckets: [] },
  similar: [{ tmdbId: 2, title: "Similar", posterPath: null, firstAirYear: 2012 }],
  viewerTracking: null,
});

describe("tv schema translationFallback defaults", () => {
  it("parses old fixtures without translationFallback as false", () => {
    expect(tmdbSearchSeriesSchema.parse({
      id: 1,
      name: "Series",
      poster_path: null,
      first_air_date: "2020-01-01",
      overview: "Overview",
    }).translationFallback).toBe(false);
    expect(seriesArchiveItemSchema.parse(archiveItem).translationFallback).toBe(false);
    expect(
      seriesArchiveResponseSchema.parse({
        totalCount: 1,
        filteredCount: 1,
        selectedGenre: null,
        selectedLanguage: null,
        selectedSort: "trending",
        selectedPeriod: "all_time",
        featuredSeries: {
          tmdbId: 1399,
          title: "Game of Thrones",
          posterPath: null,
          backdropPath: null,
          firstAirDate: null,
          firstAirYear: null,
          creator: null,
          network: null,
        },
        availableGenres: [],
        page: 1,
        limit: 20,
        hasMore: false,
        nextPage: null,
        items: [archiveItem],
      }).featuredSeries?.translationFallback,
    ).toBe(false);
    expect(cachedSeriesSchema.parse({
      id: 1,
      tmdbId: 1399,
      title: "Series",
      originalTitle: null,
      posterPath: null,
      backdropPath: null,
      firstAirDate: null,
      firstAirYear: null,
      lastAirDate: null,
      creator: null,
      network: null,
      episodeRuntime: null,
      numberOfSeasons: null,
      numberOfEpisodes: null,
      status: null,
      overview: null,
      tagline: null,
      languageCode: null,
      cachedAt: "2026-01-01T00:00:00.000Z",
    }).translationFallback).toBe(false);
    expect(trendingSeriesSchema.parse({
      tmdbId: 1,
      title: "Series",
      posterPath: null,
      firstAirYear: null,
    }).translationFallback).toBe(false);
    expect(seriesDiaryEntrySchema.parse({
      id: "entry-1",
      watchedDate: "2026-01-01",
      rating: null,
      rewatch: false,
      seriesId: 1,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      seriesTmdbId: 1399,
      seriesTitle: "Series",
      seriesPosterPath: null,
      seriesFirstAirYear: null,
      reviewId: null,
      reviewContent: null,
      reviewContainsSpoilers: null,
      reviewCreatedAt: null,
    }).translationFallback).toBe(false);
    expect(seriesSeasonDetailSchema.parse({
      tmdbId: 1399,
      season: {
        id: 1,
        seasonNumber: 1,
        name: "Season 1",
        overview: null,
        airDate: null,
        posterPath: null,
        episodeCount: 1,
      },
      episodes: [
        {
          id: 1,
          seasonNumber: 1,
          episodeNumber: 1,
          name: "Pilot",
          overview: null,
          airDate: null,
          stillPath: null,
          runtimeMinutes: null,
          runtimeLabel: null,
          viewerInteraction: null,
        },
      ],
    }).episodes[0]?.translationFallback).toBe(false);

    const parsedDetail = seriesDetailResponseSchema.parse(detailFixture());
    expect(parsedDetail.series.translationFallback).toBe(false);
    expect(parsedDetail.series.seasons[0]?.translationFallback).toBe(false);
    expect(parsedDetail.reviews[0]?.context?.translationFallback).toBe(false);
    expect(parsedDetail.similar[0]?.translationFallback).toBe(false);
  });

  it("keeps translationFallback true when the API reports a fallback", () => {
    expect(
      tmdbSearchSeriesSchema.parse({
        id: 1,
        name: "Series",
        poster_path: null,
        first_air_date: "2020-01-01",
        overview: "Overview",
        translationFallback: true,
      }).translationFallback,
    ).toBe(true);
    expect(
      seriesArchiveItemSchema.parse({ ...archiveItem, translationFallback: true })
        .translationFallback,
    ).toBe(true);

    const fixture = detailFixture();
    const withFallback = {
      ...fixture,
      series: {
        ...fixture.series,
        translationFallback: true,
        seasons: fixture.series.seasons.map((entry) => ({
          ...entry,
          translationFallback: true,
        })),
      },
      reviews: fixture.reviews.map((entry) => ({
        ...entry,
        context: entry.context
          ? { ...entry.context, translationFallback: true }
          : null,
      })),
      similar: fixture.similar.map((entry) => ({
        ...entry,
        translationFallback: true,
      })),
    };

    const parsed = seriesDetailResponseSchema.parse(withFallback);
    expect(parsed.series.translationFallback).toBe(true);
    expect(parsed.series.seasons[0]?.translationFallback).toBe(true);
    expect(parsed.reviews[0]?.context?.translationFallback).toBe(true);
    expect(parsed.similar[0]?.translationFallback).toBe(true);
  });
});
