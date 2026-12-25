import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { seedTestFilm, seedTestSeries } from "../../support/factories/media.factory";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";

describe("onboarding titles localization", () => {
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

  const put = (jar: CookieJar, path: string, body: unknown) =>
    apiRequest(
      baseUrl(),
      path,
      {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      },
      jar,
    );

  it("localizes staple films and series with fallback flags", async () => {
    const [translatedFilm, missingFilm, translatedSeries] = await Promise.all([
      seedTestFilm("Onboarding Locale Film"),
      seedTestFilm("Onboarding Missing Film", { translated: false }),
      seedTestSeries("Onboarding Locale Series"),
    ]);
    const raters = await Promise.all(
      Array.from({ length: 12 }, (_, index) => signUpTestUser(baseUrl(), `obloc${index}`)),
    );
    await Promise.all(
      raters.flatMap(({ jar }) => [
        put(jar, `/api/interactions/${translatedFilm.tmdbId}`, { rating: 8 }),
        put(jar, `/api/interactions/${missingFilm.tmdbId}`, { rating: 8 }),
        put(jar, `/api/serials/${translatedSeries.tmdbId}/interaction`, { rating: 8 }),
      ]),
    );
    const { jar } = await signUpTestUser(baseUrl(), "oblocviewer");
    const response = await apiRequest(baseUrl(), "/api/onboarding/titles?locale=tr", {}, jar);
    expect(response.status).toBe(200);
    const { items } = (await response.json()) as {
      items: Array<{ mediaType: string; tmdbId: number; title: string; translationFallback: boolean }>;
    };
    expect(items.find((item) => item.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      title: "Onboarding Locale Film (TR)",
      translationFallback: false,
    });
    expect(items.find((item) => item.tmdbId === missingFilm.tmdbId)).toMatchObject({
      title: "Onboarding Missing Film",
      translationFallback: true,
    });
    expect(items.find((item) => item.tmdbId === translatedSeries.tmdbId)).toMatchObject({
      title: "Onboarding Locale Series (TR)",
      translationFallback: false,
    });

    const englishResponse = await apiRequest(baseUrl(), "/api/onboarding/titles", {}, jar);
    const english = ((await englishResponse.json()) as { items: typeof items }).items;
    expect(english.find((item) => item.tmdbId === translatedFilm.tmdbId)).toMatchObject({
      title: "Onboarding Locale Film",
      translationFallback: false,
    });
    const invalidResponse = await apiRequest(baseUrl(), "/api/onboarding/titles?locale=de", {}, jar);
    const invalid = ((await invalidResponse.json()) as { items: typeof items }).items;
    expect(invalid.find((item) => item.tmdbId === translatedFilm.tmdbId)?.title).toBe(
      "Onboarding Locale Film",
    );
  });
});
