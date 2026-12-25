import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { seedTestFilm, seedTestSeries } from "../../support/factories/media.factory";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { films } from "../../../src/modules/films/films.entity";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";
import { MediaTranslationService } from "../../../src/modules/media/services/media-translation.service";
import { tvSeries } from "../../../src/modules/tv/tv.entity";

const randomTmdbId = () => randomInt(700_000_000, 799_999_999);
const originalFetch = globalThis.fetch;
const failingTmdbIds = new Set<number>();

const translationRowsFor = async (mediaType: "movie" | "tv", tmdbId: number) =>
  db
    .select()
    .from(mediaTranslations)
    .where(
      and(
        eq(mediaTranslations.mediaType, mediaType),
        eq(mediaTranslations.tmdbId, tmdbId),
      ),
    );

const toUrl = (input: string | URL | Request) =>
  new URL(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);

const tmdbResponse = (url: URL): Response => {
  const [, , kind, rawId, sub] = url.pathname.split("/");
  const id = Number(rawId);
  if (!Number.isFinite(id) || (kind !== "movie" && kind !== "tv")) {
    return Response.json({});
  }
  if (failingTmdbIds.has(id)) {
    return new Response("not found", { status: 404 });
  }

  if (kind === "movie") {
    if (sub === "credits") {
      return Response.json({
        cast: [],
        crew: [
          {
            id: 1,
            name: "Test Director",
            job: "Director",
            department: "Directing",
            profile_path: null,
            popularity: 1,
          },
        ],
      });
    }
    if (sub === "similar") {
      return Response.json({ page: 1, total_pages: 1, total_results: 0, results: [] });
    }
    return Response.json({
      id,
      title: `English Film ${id}`,
      original_title: `English Film ${id}`,
      original_language: "en",
      poster_path: null,
      backdrop_path: null,
      release_date: "2020-01-01",
      runtime: 100,
      overview: "English overview",
      tagline: "English tagline",
      genres: [{ id: 18, name: "Drama" }],
      translations: {
        translations: [
          {
            iso_639_1: "tr",
            iso_3166_1: "TR",
            language: "tr-TR",
            data: {
              title: `Türkçe Film ${id}`,
              overview: "Türkçe özet",
              tagline: "Türkçe slogan",
            },
          },
        ],
      },
    });
  }

  if (sub === "aggregate_credits") {
    return Response.json({ cast: [], crew: [] });
  }
  if (sub === "similar") {
    return Response.json({ page: 1, total_pages: 1, total_results: 0, results: [] });
  }
  if (sub === "season") {
    return Response.json({
      id: 1,
      name: "Season 1",
      season_number: 1,
      air_date: "2020-01-01",
      overview: "Season overview",
      poster_path: null,
      episodes: [
        {
          id: 1,
          name: "Episode 1",
          overview: "Episode overview",
          episode_number: 1,
          season_number: 1,
          still_path: null,
          air_date: "2020-01-01",
          runtime: 45,
        },
      ],
    });
  }
  return Response.json({
    id,
    name: `English Series ${id}`,
    original_name: `English Series ${id}`,
    original_language: "en",
    poster_path: null,
    backdrop_path: null,
    first_air_date: "2020-01-01",
    last_air_date: null,
    episode_run_time: [45],
    overview: "English series overview",
    tagline: "English series tagline",
    genres: [{ id: 18, name: "Drama" }],
    status: "Ended",
    in_production: false,
    number_of_seasons: 1,
    number_of_episodes: 1,
    created_by: [],
    networks: [],
    seasons: [
      {
        id: 1,
        name: "Season 1",
        season_number: 1,
        episode_count: 1,
        air_date: "2020-01-01",
        poster_path: null,
      },
    ],
    translations: {
      translations: [
        {
          iso_639_1: "tr",
          iso_3166_1: "TR",
          language: "tr-TR",
          data: {
            name: `Türkçe Dizi ${id}`,
            overview: "Türkçe dizi özeti",
            tagline: "Türkçe dizi sloganı",
          },
        },
      ],
    },
  });
};

const installTmdbFetch = () => {
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = toUrl(input);
    if (url.hostname === "api.themoviedb.org") {
      return tmdbResponse(url);
    }
    return originalFetch(input, init);
  }) as typeof fetch;
};

describe("media translation write paths", () => {
  let testServer: RunningTestServer | null = null;

  const getServer = (): RunningTestServer => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer;
  };

  beforeAll(async () => {
    installTmdbFetch();
    testServer = await startTestServer();
  });

  afterAll(async () => {
    if (testServer) await testServer.close();
    testServer = null;
    globalThis.fetch = originalFetch;
  });

  const send = (path: string, method: string, body?: unknown, jar?: CookieJar) =>
    apiRequest(
      getServer().baseUrl,
      path,
      body === undefined
        ? { method }
        : {
            method,
            headers: { "content-type": "application/json" },
            body: JSON.stringify(body),
          },
      jar,
    );

  const expectOverlay = async (
    mediaType: "movie" | "tv",
    tmdbId: number,
  ): Promise<void> => {
    const rows = await translationRowsFor(mediaType, tmdbId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      locale: "tr",
      title: mediaType === "movie" ? `Türkçe Film ${tmdbId}` : `Türkçe Dizi ${tmdbId}`,
      overview: mediaType === "movie" ? "Türkçe özet" : "Türkçe dizi özeti",
      tagline: mediaType === "movie" ? "Türkçe slogan" : "Türkçe dizi sloganı",
    });
  };

  it("caches film overlays from diary, review, list and interaction writes", async () => {
    const { jar } = await signUpTestUser(getServer().baseUrl, "trwfilm");

    const diaryId = randomTmdbId();
    expect(
      (await send("/api/diary", "POST", { tmdbId: diaryId, watchedDate: "2026-01-01" }, jar)).status,
    ).toBe(201);
    await expectOverlay("movie", diaryId);

    const reviewId = randomTmdbId();
    expect(
      (await send("/api/reviews", "POST", { tmdbId: reviewId, content: "Great film" }, jar)).status,
    ).toBe(201);
    await expectOverlay("movie", reviewId);

    const listResponse = await send("/api/lists", "POST", { title: "Turkish overlays" }, jar);
    expect(listResponse.status).toBe(201);
    const list = (await listResponse.json()) as { id: string };
    const listFilmId = randomTmdbId();
    expect(
      (await send(`/api/lists/${list.id}/items`, "POST", { tmdbId: listFilmId, itemType: "movie" }, jar))
        .status,
    ).toBe(201);
    await expectOverlay("movie", listFilmId);

    const interactionId = randomTmdbId();
    expect(
      (await send(`/api/interactions/${interactionId}`, "PUT", { liked: true }, jar)).status,
    ).toBe(200);
    await expectOverlay("movie", interactionId);
  });

  it("caches series overlays from log, interaction and season tracking writes", async () => {
    const { jar } = await signUpTestUser(getServer().baseUrl, "trwseries");

    const logId = randomTmdbId();
    expect(
      (await send(`/api/serials/${logId}/log`, "POST", { watchedDate: "2026-01-01" }, jar)).status,
    ).toBe(201);
    await expectOverlay("tv", logId);

    const interactionId = randomTmdbId();
    expect(
      (await send(`/api/serials/${interactionId}/interaction`, "PUT", { liked: true }, jar)).status,
    ).toBe(200);
    await expectOverlay("tv", interactionId);

    const trackingId = randomTmdbId();
    expect(
      (
        await send(`/api/serials/${trackingId}/seasons/1/interaction`, "PUT", { watched: true }, jar)
      ).status,
    ).toBe(200);
    await expectOverlay("tv", trackingId);
  });

  it("refreshes overlays for a stale cached title on the next write", async () => {
    const { jar } = await signUpTestUser(getServer().baseUrl, "trwstale");
    const stale = await seedTestFilm("Stale film", { translated: false });
    await db
      .update(films)
      .set({ cachedAt: new Date("2000-01-01T00:00:00Z") })
      .where(eq(films.id, stale.id));

    expect(
      (await send(`/api/interactions/${stale.tmdbId}`, "PUT", { liked: true }, jar)).status,
    ).toBe(200);
    await expectOverlay("movie", stale.tmdbId);
  });

  it("never writes translation rows on GET and serves cached rows without overlays", async () => {
    const { jar } = await signUpTestUser(getServer().baseUrl, "trwread");
    const film = await seedTestFilm("Fresh film without overlay", { translated: false });
    const series = await seedTestSeries("Fresh series without overlay", { translated: false });

    expect((await send(`/api/movies/${film.tmdbId}/detail`, "GET", undefined, jar)).status).toBe(200);
    expect((await send(`/api/serials/${series.tmdbId}/detail`, "GET", undefined, jar)).status).toBe(200);
    expect((await send("/api/movies/archive?sort=logs_desc&page=1&limit=5", "GET")).status).toBe(200);

    const listResponse = await send("/api/lists", "POST", { title: "Read-only list" }, jar);
    const list = (await listResponse.json()) as { id: string };
    expect(
      (await send(`/api/lists/${list.id}/items`, "POST", { tmdbId: film.tmdbId, itemType: "movie" }, jar))
        .status,
    ).toBe(201);
    await MediaTranslationService.deleteForTmdbIds("movie", [film.tmdbId]);
    expect(await translationRowsFor("movie", film.tmdbId)).toHaveLength(0);
    expect(await translationRowsFor("tv", series.tmdbId)).toHaveLength(0);

    expect((await send(`/api/lists/${list.id}`, "GET", undefined, jar)).status).toBe(200);
    expect((await send(`/api/movies/${film.tmdbId}/detail`, "GET", undefined, jar)).status).toBe(200);
    expect((await send(`/api/serials/${series.tmdbId}/detail`, "GET", undefined, jar)).status).toBe(200);
    expect((await send("/api/movies/archive?sort=logs_desc&page=1&limit=5", "GET")).status).toBe(200);

    expect(await translationRowsFor("movie", film.tmdbId)).toHaveLength(0);
    expect(await translationRowsFor("tv", series.tmdbId)).toHaveLength(0);

    expect(
      (await send(`/api/interactions/${film.tmdbId}`, "PUT", { liked: true }, jar)).status,
    ).toBe(200);
    await expectOverlay("movie", film.tmdbId);
    expect(await translationRowsFor("tv", series.tmdbId)).toHaveLength(0);
  });

  it("keeps stale TV read refreshes translation-write-free", async () => {
    const { jar } = await signUpTestUser(getServer().baseUrl, "trwreadtv");
    const series = await seedTestSeries("Old series title", { translated: false });
    await db
      .update(tvSeries)
      .set({ cachedAt: new Date("2000-01-01T00:00:00Z") })
      .where(eq(tvSeries.id, series.id));

    expect((await send(`/api/serials/${series.tmdbId}/detail`, "GET", undefined, jar)).status).toBe(200);
    expect(await translationRowsFor("tv", series.tmdbId)).toHaveLength(0);

    expect(
      (await send(`/api/serials/${series.tmdbId}/interaction`, "PUT", { liked: true }, jar)).status,
    ).toBe(200);
    await expectOverlay("tv", series.tmdbId);
  });

  it("keeps the user write working when the overlay fetch fails", async () => {
    const { jar } = await signUpTestUser(getServer().baseUrl, "trwfail");
    const film = await seedTestFilm("Translation failure film", { translated: false });
    failingTmdbIds.add(film.tmdbId);
    const series = await seedTestSeries("Translation failure series", { translated: false });
    failingTmdbIds.add(series.tmdbId);

    expect(
      (await send(`/api/interactions/${film.tmdbId}`, "PUT", { liked: true }, jar)).status,
    ).toBe(200);
    expect(
      (await send(`/api/serials/${series.tmdbId}/interaction`, "PUT", { liked: true }, jar)).status,
    ).toBe(200);
    expect(await translationRowsFor("movie", film.tmdbId)).toHaveLength(0);
    expect(await translationRowsFor("tv", series.tmdbId)).toHaveLength(0);
  });
});
