import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { seedTestFilm, seedTestSeries } from "../../support/factories/media.factory";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { reviews } from "../../../src/modules/reviews/reviews.entity";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";

describe("Year in Review localization", () => {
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

  it("localizes ranked, spotlight, first/last and most-liked titles with fallback flags", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "yrloc");
    const liker = await signUpTestUser(baseUrl(), "yrloclike");
    const [translated, missing] = await Promise.all([
      seedTestFilm("Year Locale Film"),
      seedTestFilm("Year Missing Film", { translated: false }),
    ]);
    expect(
      (await send(jar, "POST", "/api/diary", {
        tmdbId: translated.tmdbId,
        watchedDate: "2025-01-10",
        rating: 9,
      })).status,
    ).toBe(201);
    expect(
      (await send(jar, "POST", "/api/diary", {
        tmdbId: missing.tmdbId,
        watchedDate: "2025-02-10",
        rating: 7,
      })).status,
    ).toBe(201);
    const createdReview = await send(jar, "POST", "/api/reviews", {
      tmdbId: translated.tmdbId,
      content: "Year review excerpt unchanged",
    });
    const reviewId = ((await createdReview.json()) as { review: { id: string } }).review.id;
    await db
      .update(reviews)
      .set({ createdAt: new Date("2025-12-01T00:00:00Z") })
      .where(eq(reviews.id, reviewId));
    expect(
      (await send(liker.jar, "POST", `/api/reviews/${reviewId}/like`)).status,
    ).toBe(200);

    const read = async (query: string) => {
      const response = await apiRequest(baseUrl(), `/api/users/${username}/year/2025${query}`);
      expect(response.status).toBe(200);
      return (await response.json()) as {
        firstWatch: { tmdbId: number; title: string; translationFallback: boolean } | null;
        lastWatch: { tmdbId: number; title: string; translationFallback: boolean } | null;
        topFilms: Array<{ tmdbId: number; title: string; translationFallback: boolean }>;
        topFilm: { title: string; translationFallback: boolean } | null;
        reviews: {
          mostLiked: { mediaTitle: string; translationFallback: boolean; excerpt: string } | null;
        };
        persona: unknown;
      };
    };

    const tr = await read("?locale=tr");
    expect(tr.firstWatch).toMatchObject({
      title: "Year Locale Film (TR)",
      translationFallback: false,
    });
    expect(tr.lastWatch).toMatchObject({
      title: "Year Missing Film",
      translationFallback: true,
    });
    expect(tr.topFilms.find((title) => title.tmdbId === translated.tmdbId)).toMatchObject({
      title: "Year Locale Film (TR)",
      translationFallback: false,
    });
    expect(tr.topFilms.find((title) => title.tmdbId === missing.tmdbId)).toMatchObject({
      title: "Year Missing Film",
      translationFallback: true,
    });
    expect(tr.topFilm).toMatchObject({
      title: "Year Locale Film (TR)",
      translationFallback: false,
    });
    expect(tr.reviews.mostLiked).toMatchObject({
      mediaTitle: "Year Locale Film (TR)",
      translationFallback: false,
      excerpt: "Year review excerpt unchanged",
    });

    const en = await read("");
    expect(en.firstWatch).toMatchObject({
      title: "Year Locale Film",
      translationFallback: false,
    });
    expect(en.persona).toEqual(tr.persona);

    const invalid = await read("?locale=de");
    expect(invalid.firstWatch?.title).toBe("Year Locale Film");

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

  it("localizes a most-liked season review title with the API locale", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "yrseason");
    const liker = await signUpTestUser(baseUrl(), "yrseasonlike");
    const serial = await seedTestSeries("Year Season Series");
    const created = await send(jar, "POST", `/api/serials/${serial.tmdbId}/seasons/2/review`, {
      content: "A season to remember.",
    });
    expect(created.status).toBe(200);
    const reviewId = ((await created.json()) as { id: string }).id;
    await db
      .update(reviews)
      .set({ createdAt: new Date("2025-12-01T00:00:00Z") })
      .where(eq(reviews.id, reviewId));
    expect((await send(liker.jar, "POST", `/api/reviews/${reviewId}/like`)).status).toBe(200);

    const read = async (query: string) => {
      const response = await apiRequest(baseUrl(), `/api/users/${username}/year/2025${query}`);
      expect(response.status).toBe(200);
      return (await response.json()) as {
        reviews: { mostLiked: { mediaTitle: string; translationFallback: boolean } | null };
      };
    };

    expect((await read("?locale=tr")).reviews.mostLiked).toMatchObject({
      mediaTitle: "Year Season Series (TR) · Sezon 2",
      translationFallback: false,
    });
    expect((await read("")).reviews.mostLiked).toMatchObject({
      mediaTitle: "Year Season Series · Season 2",
      translationFallback: false,
    });
  });
});
