import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import * as RealBaseClient from "../../../src/infrastructure/tmdb/base-client";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { seedTestSeries } from "../../support/factories/media.factory";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";

let fakeSeriesTmdbId = -1;
const realFetchTMDB = RealBaseClient.fetchTMDB;

const detailFixture = () => ({
  id: fakeSeriesTmdbId,
  name: "Progress Public Serial",
  poster_path: "/poster.jpg",
  backdrop_path: null,
  number_of_seasons: 3,
  number_of_episodes: 7,
  seasons: [
    { id: 0, name: "Specials", season_number: 0, episode_count: 2, air_date: null, poster_path: null },
    { id: 1, name: "Season 1", season_number: 1, episode_count: 3, air_date: null, poster_path: null },
    { id: 2, name: "Season 2", season_number: 2, episode_count: 2, air_date: null, poster_path: null },
  ],
});

// Only this test's series is faked: its detail resolves, other TMDB calls fail.
void mock.module("../../../src/infrastructure/tmdb/base-client", () => ({
  ...RealBaseClient,
  fetchTMDB: (endpoint: string) => {
    const prefix = `/tv/${fakeSeriesTmdbId}`;
    if (!endpoint.startsWith(prefix)) return realFetchTMDB(endpoint);
    if (endpoint.startsWith(`${prefix}?`)) return Promise.resolve(detailFixture());
    return Promise.reject(new Error("TMDB Error: 404 Not Found"));
  },
}));

type ProgressBody = {
  series: {
    tmdbId: number;
    title: string;
    numberOfSeasons: number | null;
    numberOfEpisodes: number | null;
  };
  viewerTracking: {
    watchedEpisodesCount: number;
    watchedEpisodes: { seasonNumber: number; episodeNumber: number }[];
    currentEpisode: { seasonNumber: number; episodeNumber: number } | null;
  };
  seasons: {
    seasonNumber: number;
    episodeCount: number | null;
    viewerInteraction: {
      watched: boolean;
      liked: boolean;
      rating: number | null;
      hasReview: boolean;
      watchedEpisodeCount: number;
    };
  }[];
};

describe("GET /api/public/:username/serials/:tmdbId", () => {
  let testServer: RunningTestServer | null = null;
  let jar: CookieJar;
  let username: string;
  let tmdbId: number;

  const getServer = (): RunningTestServer => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer;
  };

  beforeAll(async () => {
    testServer = await startTestServer();
    const signedUp = await signUpTestUser(getServer().baseUrl, "sprog");
    jar = signedUp.jar;
    username = signedUp.username;
    ({ tmdbId } = await seedTestSeries("Progress Public Serial"));
    fakeSeriesTmdbId = tmdbId;
  });

  afterAll(async () => {
    if (!testServer) return;
    await testServer.close();
    testServer = null;
  });

  const authedRequest = (path: string, method: string, body?: unknown) => {
    const init: RequestInit = {
      method,
      headers: { "content-type": "application/json" },
    };
    if (body !== undefined) {
      init.body = JSON.stringify(body);
    }
    return apiRequest(getServer().baseUrl, path, init, jar);
  };

  it("reports per-season progress, viewer tracking, and the next unwatched episode", async () => {
    const marked = await authedRequest(`/api/serials/${tmdbId}/seasons/1/watched-through/2`, "POST");
    expect(marked.status).toBe(200);

    const seasonUpdate = await authedRequest(
      `/api/serials/${tmdbId}/seasons/1/interaction`,
      "PUT",
      { liked: true, rating: 8.5 },
    );
    expect(seasonUpdate.status).toBe(200);

    const response = await apiRequest(
      getServer().baseUrl,
      `/api/public/${username}/serials/${tmdbId}`,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("public");

    const body = (await response.json()) as ProgressBody;
    expect(body.series).toMatchObject({
      tmdbId,
      title: "Progress Public Serial",
      numberOfSeasons: 3,
      // Normalization counts regular-season episodes only (3 + 2).
      numberOfEpisodes: 5,
    });
    expect(body.viewerTracking.watchedEpisodesCount).toBe(2);
    expect(body.viewerTracking.watchedEpisodes).toEqual([
      { seasonNumber: 1, episodeNumber: 1 },
      { seasonNumber: 1, episodeNumber: 2 },
    ]);
    expect(body.viewerTracking.currentEpisode).toMatchObject({
      seasonNumber: 1,
      episodeNumber: 3,
    });

    const bySeason = new Map(body.seasons.map((season) => [season.seasonNumber, season]));
    expect(bySeason.get(1)).toMatchObject({
      episodeCount: 3,
      viewerInteraction: {
        liked: true,
        rating: 8.5,
        hasReview: false,
        watchedEpisodeCount: 2,
      },
    });
    expect(bySeason.get(2)).toMatchObject({
      episodeCount: 2,
      viewerInteraction: { liked: false, rating: null, watchedEpisodeCount: 0 },
    });
    expect(bySeason.get(0)).toMatchObject({
      episodeCount: 2,
      viewerInteraction: { watchedEpisodeCount: 0 },
    });
  });

  it("rejects a non-numeric tmdbId", async () => {
    const response = await apiRequest(
      getServer().baseUrl,
      `/api/public/${username}/serials/not-a-number`,
    );
    expect(response.status).toBe(400);
  });
});
