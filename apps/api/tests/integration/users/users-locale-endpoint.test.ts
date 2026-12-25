import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { seedTestFilm } from "../../support/factories/media.factory";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";

describe("profile locale endpoint and review detail localization", () => {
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

  it("persists en/tr through PUT /api/users/me/locale and keeps locale off public profiles", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "locme");

    expect((await apiRequest(baseUrl(), "/api/users/me/locale", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ locale: "tr" }),
    })).status).toBe(401);

    for (const body of [{ locale: "de" }, {}]) {
      const response = await send(jar, "PUT", "/api/users/me/locale", body);
      expect(response.status).toBe(400);
      const error = (await response.json()) as { error: { code: string } };
      expect(error.error.code).toBe("VALIDATION_ERROR");
    }

    const setTr = await send(jar, "PUT", "/api/users/me/locale", { locale: "tr" });
    expect(setTr.status).toBe(200);
    expect(await setTr.json()).toEqual({ locale: "tr" });

    const me = (await (await send(jar, "GET", "/api/users/me")).json()) as {
      locale: string | null;
    };
    expect(me.locale).toBe("tr");

    const setEn = await send(jar, "PUT", "/api/users/me/locale", { locale: "en" });
    expect(await setEn.json()).toEqual({ locale: "en" });
    const meEn = (await (await send(jar, "GET", "/api/users/me")).json()) as {
      locale: string | null;
    };
    expect(meEn.locale).toBe("en");

    const publicProfile = (await (
      await send(jar, "GET", `/api/users/${username}`)
    ).json()) as Record<string, unknown>;
    expect("locale" in publicProfile).toBe(false);
  });

  it("localizes profile review detail and me-summary recent posters with fallback flags", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "locreview");
    const translated = await seedTestFilm("Review Locale Film");
    const missing = await seedTestFilm("Review Locale Missing", { translated: false });

    for (const film of [translated, missing]) {
      const logged = await send(jar, "POST", "/api/diary?locale=tr", {
        tmdbId: film.tmdbId,
        watchedDate: "2026-04-01",
      });
      expect(logged.status).toBe(201);
    }
    const created = await send(jar, "POST", "/api/reviews?locale=tr", {
      tmdbId: translated.tmdbId,
      content: "Unchanged review text",
      containsSpoilers: false,
    });
    expect(created.status).toBe(201);
    const createdBody = (await created.json()) as {
      review: { id: string };
      movie: { title: string; translationFallback: boolean };
    };
    expect(createdBody.movie).toMatchObject({
      title: "Review Locale Film (TR)",
      translationFallback: false,
    });

    const detailResponse = await apiRequest(
      baseUrl(),
      `/api/users/${username}/reviews/${createdBody.review.id}?locale=tr`,
    );
    expect(detailResponse.status).toBe(200);
    const detail = (await detailResponse.json()) as {
      content: string;
      media: { title: string; translationFallback: boolean };
    };
    expect(detail.content).toBe("Unchanged review text");
    expect(detail.media).toMatchObject({
      title: "Review Locale Film (TR)",
      translationFallback: false,
    });

    const missingReview = (await (
      await send(jar, "POST", "/api/reviews?locale=tr", {
        tmdbId: missing.tmdbId,
        content: "Missing translation review",
      })
    ).json()) as {
      review: { id: string };
      movie: { title: string; translationFallback: boolean };
    };
    expect(missingReview.movie).toMatchObject({
      title: "Review Locale Missing",
      translationFallback: true,
    });
    const missingDetail = (await (
      await apiRequest(
        baseUrl(),
        `/api/users/${username}/reviews/${missingReview.review.id}?locale=tr`,
      )
    ).json()) as { content: string; media: { title: string; translationFallback: boolean } };
    expect(missingDetail.content).toBe("Missing translation review");
    expect(missingDetail.media).toMatchObject({
      title: "Review Locale Missing",
      translationFallback: true,
    });

    const summary = (await (await send(jar, "GET", "/api/users/me/summary?locale=tr")).json()) as {
      recentPosters: Array<{ tmdbId: number; title: string; translationFallback: boolean }>;
    };
    expect(summary.recentPosters.find((poster) => poster.tmdbId === translated.tmdbId)).toMatchObject({
      title: "Review Locale Film (TR)",
      translationFallback: false,
    });
    expect(summary.recentPosters.find((poster) => poster.tmdbId === missing.tmdbId)).toMatchObject({
      title: "Review Locale Missing",
      translationFallback: true,
    });

    const rows = await db
      .select({ id: mediaTranslations.id })
      .from(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, "movie"),
          eq(mediaTranslations.tmdbId, missing.tmdbId),
        ),
      );
    expect(rows).toHaveLength(0);
  });
});
