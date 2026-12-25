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

describe("diary and serial log localization", () => {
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

  it("localizes diary list/create and serial logs without touching user text or writing GET rows", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "dloc");
    const [translated, missing, translatedSeries, missingSeries] = await Promise.all([
      seedTestFilm("Diary Locale Film"),
      seedTestFilm("Diary Missing Film", { translated: false }),
      seedTestSeries("Diary Locale Series"),
      seedTestSeries("Diary Missing Series", { translated: false }),
    ]);

    const created = await send(jar, "POST", "/api/diary?locale=tr", {
      tmdbId: translated.tmdbId,
      watchedDate: "2026-06-01",
      rating: 8,
      review: "Diary review stays unchanged",
      note: "Diary note stays unchanged",
    });
    expect(created.status).toBe(201);
    const createdBody = (await created.json()) as {
      movie: { title: string; translationFallback: boolean };
      review: { content: string } | null;
    };
    expect(createdBody.movie).toMatchObject({
      title: "Diary Locale Film (TR)",
      translationFallback: false,
    });
    expect(createdBody.review?.content).toBe("Diary review stays unchanged");

    const createdMissing = await send(jar, "POST", "/api/diary?locale=tr", {
      tmdbId: missing.tmdbId,
      watchedDate: "2026-06-02",
    });
    expect(createdMissing.status).toBe(201);
    const missingBody = (await createdMissing.json()) as {
      movie: { title: string; translationFallback: boolean };
    };
    expect(missingBody.movie).toMatchObject({
      title: "Diary Missing Film",
      translationFallback: true,
    });

    const diary = (await (await send(jar, "GET", "/api/diary?locale=tr")).json()) as Array<{
      movieTmdbId: number;
      movieTitle: string;
      reviewContent: string | null;
      translationFallback: boolean;
    }>;
    expect(diary.find((entry) => entry.movieTmdbId === translated.tmdbId)).toMatchObject({
      movieTitle: "Diary Locale Film (TR)",
      reviewContent: "Diary review stays unchanged",
      translationFallback: false,
    });
    expect(diary.find((entry) => entry.movieTmdbId === missing.tmdbId)).toMatchObject({
      movieTitle: "Diary Missing Film",
      translationFallback: true,
    });
    const english = (await (await send(jar, "GET", "/api/diary")).json()) as Array<{
      movieTmdbId: number;
      movieTitle: string;
      translationFallback: boolean;
    }>;
    expect(english.find((entry) => entry.movieTmdbId === translated.tmdbId)).toMatchObject({
      movieTitle: "Diary Locale Film",
      translationFallback: false,
    });
    const invalid = (await (await send(jar, "GET", "/api/diary?locale=de")).json()) as Array<{
      movieTmdbId: number;
      movieTitle: string;
    }>;
    expect(invalid.find((entry) => entry.movieTmdbId === translated.tmdbId)?.movieTitle).toBe(
      "Diary Locale Film",
    );

    const serialCreated = await send(jar, "POST", `/api/serials/${translatedSeries.tmdbId}/log?locale=tr`, {
      watchedDate: "2026-06-03",
    });
    expect(serialCreated.status).toBe(201);
    const serialBody = (await serialCreated.json()) as {
      series: { title: string; translationFallback: boolean };
    };
    expect(serialBody.series).toMatchObject({
      title: "Diary Locale Series (TR)",
      translationFallback: false,
    });
    expect(
      (await send(jar, "POST", `/api/serials/${missingSeries.tmdbId}/log?locale=tr`, {
        watchedDate: "2026-06-04",
      })).status,
    ).toBe(201);

    const logs = (await (await send(jar, "GET", "/api/serials/logs?locale=tr")).json()) as Array<{
      seriesTmdbId: number;
      seriesTitle: string;
      translationFallback: boolean;
    }>;
    expect(logs.find((entry) => entry.seriesTmdbId === translatedSeries.tmdbId)).toMatchObject({
      seriesTitle: "Diary Locale Series (TR)",
      translationFallback: false,
    });
    expect(logs.find((entry) => entry.seriesTmdbId === missingSeries.tmdbId)).toMatchObject({
      seriesTitle: "Diary Missing Series",
      translationFallback: true,
    });

    for (const [mediaType, tmdbId] of [
      ["movie", missing.tmdbId],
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
    expect(username).toContain("dloc");
  });
});
