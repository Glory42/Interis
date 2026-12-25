import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { seedTestFilm, seedTestSeries } from "../../support/factories/media.factory";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";
import { tvSeries } from "../../../src/modules/tv/tv.entity";

const waitForActivities = () => new Promise((resolve) => setTimeout(resolve, 250));

describe("public widget API localization", () => {
  let testServer: RunningTestServer | null = null;
  const baseUrl = () => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };
  const tmdb = installTmdbFetchMock(() => new Response("not found", { status: 404 }));

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    await testServer?.close();
    testServer = null;
    tmdb.restore();
  });

  const send = (jar: CookieJar, method: string, path: string, body?: unknown) =>
    apiRequest(
      baseUrl(),
      path,
      {
        method,
        headers: body === undefined ? {} : { "content-type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      jar,
    );

  const getJson = async <T>(path: string): Promise<{ body: T; cacheControl: string | null; vary: string | null }> => {
    const response = await apiRequest(baseUrl(), path);
    expect(response.status).toBe(200);
    return {
      body: (await response.json()) as T,
      cacheControl: response.headers.get("cache-control"),
      vary: response.headers.get("vary"),
    };
  };

  it("localizes every public media-bearing endpoint with opt-in locale and English default", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "publoc");
    const [film, missingFilm, series, missingSeries] = await Promise.all([
      seedTestFilm("Public Locale Film"),
      seedTestFilm("Public Missing Film", { translated: false }),
      seedTestSeries("Public Locale Series"),
      seedTestSeries("Public Missing Series", { translated: false }),
    ]);

    for (const movie of [film, missingFilm]) {
      expect(
        (await send(jar, "POST", "/api/diary", {
          tmdbId: movie.tmdbId,
          watchedDate: "2026-09-01",
          rating: 8,
          review: "Public film review unchanged",
        })).status,
      ).toBe(201);
    }
    for (const movie of [film, missingFilm]) {
      expect(
        (await send(jar, "PUT", `/api/interactions/${movie.tmdbId}`, {
          liked: true,
          watchlisted: true,
          watched: true,
          rating: 8,
        })).status,
      ).toBe(200);
    }
    for (const show of [series, missingSeries]) {
      expect(
        (await send(jar, "PUT", `/api/serials/${show.tmdbId}/interaction`, {
          liked: true,
          watchlisted: true,
          rating: 8,
        })).status,
      ).toBe(200);
      expect(
        (await send(jar, "POST", `/api/serials/${show.tmdbId}/log`, {
          watchedDate: "2026-09-01",
        })).status,
      ).toBe(201);
    }

    expect(
      (await send(jar, "PUT", `/api/serials/${series.tmdbId}/interaction`, {
        watchlisted: true,
      })).status,
    ).toBe(200);

    const [cw, cwMissing] = await Promise.all([
      seedTestSeries("Public CW Series"),
      seedTestSeries("Public CW Missing", { translated: false }),
    ]);
    await Promise.all([
      db.update(tvSeries).set({ numberOfEpisodes: 10 }).where(eq(tvSeries.id, cw.id)),
      db.update(tvSeries).set({ numberOfEpisodes: 10 }).where(eq(tvSeries.id, cwMissing.id)),
    ]);
    for (const show of [cw, cwMissing]) {
      expect(
        (await send(jar, "PUT", `/api/serials/${show.tmdbId}/seasons/1/episodes/1/interaction`, {
          watched: true,
        })).status,
      ).toBe(200);
    }

    const list = (await (
      await send(jar, "POST", "/api/lists", {
        title: "Public User List",
        description: "Unchanged description",
        isPublic: true,
      })
    ).json()) as { id: string };
    for (const item of [
      { tmdbId: film.tmdbId, itemType: "movie", note: "note untouched" },
      { tmdbId: missingFilm.tmdbId, itemType: "movie" },
      { tmdbId: series.tmdbId, itemType: "serial" },
    ]) {
      expect((await send(jar, "POST", `/api/lists/${list.id}/items`, item)).status).toBe(201);
    }

    expect(
      (await send(jar, "PUT", "/api/users/me", {
        topPicks: [
          {
            categoryId: 1,
            items: [
              { slot: 1, mediaType: "movie", mediaSource: "tmdb", mediaSourceId: String(film.tmdbId) },
            ],
          },
        ],
      })).status,
    ).toBe(200);
    await waitForActivities();

    const profile = await getJson<Record<string, unknown>>(`/api/public/${username}/profile?locale=tr`);
    expect("locale" in profile.body).toBe(false);
    expect(profile.cacheControl).toContain("public");
    expect(profile.vary).toContain("Accept-Encoding");

    const diary = await getJson<Array<{ media: { tmdbId: number; title: string; translationFallback: boolean }; review: { content: string } | null }>>(
      `/api/public/${username}/diary?locale=tr`,
    );
    expect(diary.body.find((item) => item.media.tmdbId === film.tmdbId)).toMatchObject({
      media: { title: "Public Locale Film (TR)", translationFallback: false },
      review: { content: "Public film review unchanged" },
    });
    expect(diary.body.find((item) => item.media.tmdbId === missingFilm.tmdbId)).toMatchObject({
      media: { title: "Public Missing Film", translationFallback: true },
    });

    const recent = await getJson<Array<{ movie?: { tmdbId: number; title: string; translationFallback: boolean } }>>(
      `/api/public/${username}/recent?locale=tr&limit=20`,
    );
    const recentMovie = recent.body
      .map((item) => item.movie)
      .find((movie) => movie?.tmdbId === film.tmdbId);
    expect(recentMovie).toMatchObject({
      title: "Public Locale Film (TR)",
      translationFallback: false,
    });

    const activity = await getJson<Array<{ movie?: { tmdbId: number; title: string; translationFallback: boolean } }>>(
      `/api/public/${username}/activity?locale=tr`,
    );
    const activityMovie = activity.body
      .map((item) => item.movie)
      .find((movie) => movie?.tmdbId === missingFilm.tmdbId);
    expect(activityMovie).toMatchObject({
      title: "Public Missing Film",
      translationFallback: true,
    });

    const reviews = await getJson<Array<{ tmdbId: number; title: string; content: string; translationFallback: boolean }>>(
      `/api/public/${username}/reviews?locale=tr`,
    );
    expect(reviews.body.find((row) => row.tmdbId === film.tmdbId)).toMatchObject({
      title: "Public Locale Film (TR)",
      content: "Public film review unchanged",
      translationFallback: false,
    });

    const lists = await getJson<Array<{ title: string; items: Array<{ tmdbId: number; title: string; note: string | null; translationFallback: boolean }> }>>(
      `/api/public/${username}/lists?locale=tr`,
    );
    const publicList = lists.body.find((entry) => entry.title === "Public User List");
    expect(publicList?.items.find((item) => item.tmdbId === film.tmdbId)).toMatchObject({
      title: "Public Locale Film (TR)",
      note: "note untouched",
      translationFallback: false,
    });
    expect(publicList?.items.find((item) => item.tmdbId === missingFilm.tmdbId)).toMatchObject({
      title: "Public Missing Film",
      translationFallback: true,
    });

    const likes = await getJson<Array<{ tmdbId: number; title: string; translationFallback: boolean }>>(
      `/api/public/${username}/likes?locale=tr`,
    );
    expect(likes.body.find((item) => item.tmdbId === film.tmdbId)).toMatchObject({
      title: "Public Locale Film (TR)",
      translationFallback: false,
    });
    const watchlist = await getJson<Array<{ tmdbId: number; title: string; translationFallback: boolean }>>(
      `/api/public/${username}/watchlist?locale=tr`,
    );
    expect(watchlist.body.find((item) => item.tmdbId === series.tmdbId)).toMatchObject({
      title: "Public Locale Series (TR)",
      translationFallback: false,
    });

    const top4 = await getJson<{ categories: Array<{ items: Array<{ title: string | null; translationFallback: boolean }> }> }>(
      `/api/public/${username}/top4?locale=tr`,
    );
    expect(top4.body.categories[0]?.items[0]).toMatchObject({
      title: "Public Locale Film (TR)",
      translationFallback: false,
    });

    const moviesWatched = await getJson<Array<{ tmdbId: number; title: string; translationFallback: boolean }>>(
      `/api/public/${username}/movies/watched?locale=tr`,
    );
    expect(moviesWatched.body.find((item) => item.tmdbId === film.tmdbId)).toMatchObject({
      title: "Public Locale Film (TR)",
      translationFallback: false,
    });
    expect(moviesWatched.body.find((item) => item.tmdbId === missingFilm.tmdbId)).toMatchObject({
      title: "Public Missing Film",
      translationFallback: true,
    });

    const serialsWatched = await getJson<Array<{ tmdbId: number; title: string; translationFallback: boolean }>>(
      `/api/public/${username}/serials/watched?locale=tr`,
    );
    expect(serialsWatched.body.find((item) => item.tmdbId === series.tmdbId)).toMatchObject({
      title: "Public Locale Series (TR)",
      translationFallback: false,
    });

    const currentlyWatching = await getJson<Array<{ tmdbId: number; title: string; translationFallback: boolean }>>(
      `/api/public/${username}/serials/currently-watching?locale=tr`,
    );
    expect(currentlyWatching.body.find((item) => item.tmdbId === cw.tmdbId)).toMatchObject({
      title: "Public CW Series (TR)",
      translationFallback: false,
    });
    expect(currentlyWatching.body.find((item) => item.tmdbId === cwMissing.tmdbId)).toMatchObject({
      title: "Public CW Missing",
      translationFallback: true,
    });

    const progress = await getJson<{ series: { title: string; translationFallback: boolean } }>(
      `/api/public/${username}/serials/${series.tmdbId}?locale=tr`,
    );
    expect(progress.body.series).toMatchObject({
      title: "Public Locale Series (TR)",
      translationFallback: false,
    });

    const englishDiary = await getJson<Array<{ media: { tmdbId: number; title: string; translationFallback: boolean } }>>(
      `/api/public/${username}/diary`,
    );
    expect(englishDiary.body.find((item) => item.media.tmdbId === film.tmdbId)?.media).toMatchObject({
      title: "Public Locale Film",
      translationFallback: false,
    });
    const invalidActivity = await getJson<Array<{ movie?: { title: string } }>>(
      `/api/public/${username}/activity?locale=de`,
    );
    expect(
      invalidActivity.body.some((item) => item.movie?.title === "Public Locale Film"),
    ).toBe(true);
    expect(
      invalidActivity.body.some((item) => item.movie?.title === "Public Locale Film (TR)"),
    ).toBe(false);

    for (const [mediaType, tmdbId] of [
      ["movie", missingFilm.tmdbId],
      ["tv", missingSeries.tmdbId],
    ] as const) {
      const rows = await db
        .select({ id: mediaTranslations.id })
        .from(mediaTranslations)
        .where(
          and(
            eq(mediaTranslations.mediaType, mediaType),
            eq(mediaTranslations.tmdbId, tmdbId),
          ),
        );
      expect(rows).toHaveLength(0);
    }
  });
});
