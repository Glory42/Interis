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

describe("profile tabs localization", () => {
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

  const getJson = async <T>(path: string, jar?: CookieJar): Promise<T> => {
    const response = await apiRequest(baseUrl(), path, {}, jar);
    expect(response.status).toBe(200);
    return (await response.json()) as T;
  };

  it("localizes shelves, diary, reviews, liked reviews, top4 and currently watching", async () => {
    const owner = await signUpTestUser(baseUrl(), "loctabs");
    const actor = await signUpTestUser(baseUrl(), "loctabsact");
    const [translatedFilm, missingFilm, translatedSeries] = await Promise.all([
      seedTestFilm("Tab Film"),
      seedTestFilm("Tab Missing Film", { translated: false }),
      seedTestSeries("Tab Series"),
    ]);

    await send(owner.jar, "PUT", `/api/interactions/${translatedFilm.tmdbId}`, { liked: true, watchlisted: true });
    await send(owner.jar, "PUT", `/api/interactions/${missingFilm.tmdbId}`, { liked: true });
    await send(owner.jar, "PUT", `/api/serials/${translatedSeries.tmdbId}/interaction`, { liked: true });

    for (const film of [translatedFilm, missingFilm]) {
      const response = await send(owner.jar, "POST", "/api/diary", {
        tmdbId: film.tmdbId,
        watchedDate: "2026-05-01",
        note: "private note unchanged",
      });
      expect(response.status).toBe(201);
    }
    const ownReview = await send(owner.jar, "POST", "/api/reviews", {
      tmdbId: translatedFilm.tmdbId,
      content: "Own review unchanged",
    });
    expect(ownReview.status).toBe(201);

    for (const film of [translatedFilm, missingFilm]) {
      const response = await send(actor.jar, "POST", "/api/reviews", {
        tmdbId: film.tmdbId,
        content: "Actor review unchanged",
      });
      const { review } = (await response.json()) as { review: { id: string } };
      expect((await send(owner.jar, "POST", `/api/reviews/${review.id}/like`)).status).toBe(200);
    }

    const diary = await getJson<Array<{ mediaType: string; note?: string; media: { tmdbId: number; title: string; translationFallback: boolean } }>>(
      `/api/users/${owner.username}/diary?locale=tr`,
      owner.jar,
    );
    expect(diary.find((item) => item.media.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      note: "private note unchanged",
      media: { title: "Tab Film (TR)", translationFallback: false },
    });
    expect(diary.find((item) => item.media.tmdbId === missingFilm.tmdbId)).toMatchObject({
      media: { title: "Tab Missing Film", translationFallback: true },
    });

    const reviews = await getJson<Array<{ tmdbId: number; content: string; title: string; translationFallback: boolean }>>(
      `/api/users/${owner.username}/reviews?locale=tr`,
    );
    expect(reviews.find((row) => row.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      content: "Own review unchanged",
      title: "Tab Film (TR)",
      translationFallback: false,
    });

    const likedReviews = await getJson<Array<{ mediaTitle: string; content: string; translationFallback: boolean }>>(
      `/api/users/${owner.username}/liked-reviews?locale=tr`,
    );
    expect(likedReviews.map((row) => row.content)).toContain("Actor review unchanged");
    expect(likedReviews.find((row) => row.mediaTitle === "Tab Film (TR)")).toMatchObject({
      translationFallback: false,
    });
    expect(likedReviews.find((row) => row.mediaTitle === "Tab Missing Film")).toMatchObject({
      translationFallback: true,
    });

    const likes = await getJson<{ items: Array<{ tmdbId: number; title: string; translationFallback: boolean }>; total: number }>(
      `/api/users/${owner.username}/likes?locale=tr`,
    );
    expect(likes.total).toBe(3);
    expect(likes.items.find((item) => item.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      title: "Tab Film (TR)",
      translationFallback: false,
    });
    expect(likes.items.find((item) => item.tmdbId === missingFilm.tmdbId)).toMatchObject({
      title: "Tab Missing Film",
      translationFallback: true,
    });
    expect(likes.items.find((item) => item.tmdbId === translatedSeries.tmdbId)).toMatchObject({
      title: "Tab Series (TR)",
      translationFallback: false,
    });

    const shelfEn = await getJson<{ items: Array<{ tmdbId: number; title: string; translationFallback: boolean }> }>(
      `/api/users/${owner.username}/likes?locale=de`,
    );
    expect(shelfEn.items.find((item) => item.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      title: "Tab Film",
      translationFallback: false,
    });

    const cwTranslated = await seedTestSeries("CW Tab Series");
    const cwMissing = await seedTestSeries("CW Missing Series", { translated: false });
    await Promise.all([
      db.update(tvSeries).set({ numberOfEpisodes: 10 }).where(eq(tvSeries.id, cwTranslated.id)),
      db.update(tvSeries).set({ numberOfEpisodes: 10 }).where(eq(tvSeries.id, cwMissing.id)),
    ]);
    for (const series of [cwTranslated, cwMissing]) {
      expect(
        (await send(owner.jar, "PUT", `/api/serials/${series.tmdbId}/seasons/1/episodes/1/interaction`, { watched: true })).status,
      ).toBe(200);
    }
    const watching = await getJson<Array<{ tmdbId: number; title: string; translationFallback: boolean }>>(
      `/api/users/${owner.username}/serials/currently-watching?locale=tr`,
    );
    expect(watching.find((item) => item.tmdbId === cwTranslated.tmdbId)).toMatchObject({
      title: "CW Tab Series (TR)",
      translationFallback: false,
    });
    expect(watching.find((item) => item.tmdbId === cwMissing.tmdbId)).toMatchObject({
      title: "CW Missing Series",
      translationFallback: true,
    });

    expect(
      (await send(owner.jar, "PUT", "/api/users/me", {
        topPicks: [
          {
            categoryId: 1,
            items: [
              { slot: 1, mediaType: "movie", mediaSource: "tmdb", mediaSourceId: String(translatedFilm.tmdbId) },
            ],
          },
        ],
      })).status,
    ).toBe(200);
    const top4 = await getJson<{ categories: Array<{ items: Array<{ title: string | null; translationFallback: boolean }> }> }>(
      `/api/users/${owner.username}/top4?locale=tr`,
    );
    expect(top4.categories[0]?.items[0]).toMatchObject({
      title: "Tab Film (TR)",
      translationFallback: false,
    });

    for (const tmdbId of [missingFilm.tmdbId]) {
      const rows = await db
        .select({ id: mediaTranslations.id })
        .from(mediaTranslations)
        .where(and(eq(mediaTranslations.mediaType, "movie"), eq(mediaTranslations.tmdbId, tmdbId)));
      expect(rows).toHaveLength(0);
    }
  });
});
