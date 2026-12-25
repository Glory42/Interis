import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import { seedTestSeries } from "../../support/factories/media.factory";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";

describe("serial progress localization", () => {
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

  it("localizes the series title with fallback flags and keeps English by default", async () => {
    const { username } = await signUpTestUser(baseUrl(), "tvprogloc");
    const [translated, missing] = await Promise.all([
      seedTestSeries("Progress Locale Series"),
      seedTestSeries("Progress Missing Series", { translated: false }),
    ]);

    const read = async (tmdbId: number, query: string) => {
      const response = await apiRequest(
        baseUrl(),
        `/api/public/${username}/serials/${tmdbId}${query}`,
      );
      expect(response.status).toBe(200);
      return (await response.json()) as {
        series: { title: string; translationFallback: boolean };
      };
    };

    expect((await read(translated.tmdbId, "?locale=tr")).series).toMatchObject({
      title: "Progress Locale Series (TR)",
      translationFallback: false,
    });
    expect((await read(missing.tmdbId, "?locale=tr")).series).toMatchObject({
      title: "Progress Missing Series",
      translationFallback: true,
    });
    expect((await read(translated.tmdbId, "")).series).toMatchObject({
      title: "Progress Locale Series",
      translationFallback: false,
    });
    expect((await read(translated.tmdbId, "?locale=de")).series.title).toBe(
      "Progress Locale Series",
    );
  });
});
