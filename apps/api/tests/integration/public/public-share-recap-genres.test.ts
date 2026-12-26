import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { WATCH_LOG_MEDIA, watchLogClient } from "../../support/factories/watch-log.factory";
import { installTmdbFetchMock } from "../../support/tmdb-fetch-mock";
import { db } from "../../../src/infrastructure/database/db";
import { films as filmTable } from "../../../src/modules/films/films.entity";

const [FILM] = WATCH_LOG_MEDIA as [(typeof WATCH_LOG_MEDIA)[0]];

const CATALOGS = {
  en: {
    movie: [{ id: 878, name: "Science Fiction" }, { id: 18, name: "Drama" }],
    tv: [{ id: 10765, name: "Sci-Fi & Fantasy" }, { id: 18, name: "Drama" }],
  },
  tr: {
    movie: [{ id: 878, name: "Bilim Kurgu" }, { id: 18, name: "Dram" }],
    tv: [{ id: 10765, name: "Bilim Kurgu & Fantastik" }, { id: 18, name: "Dram" }],
  },
} as const;

describe("Year in Review Turkish genre localization", () => {
  let testServer: RunningTestServer | null = null;
  const baseUrl = () => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };
  const films = watchLogClient(baseUrl, FILM);
  const tmdb = installTmdbFetchMock((url) => {
    const mediaType = url.pathname.endsWith("/genre/movie/list") ? "movie" : "tv";
    const locale = url.searchParams.get("language") === "tr-TR" ? "tr" : "en";
    return Response.json({ genres: CATALOGS[locale][mediaType] });
  });

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    await testServer?.close();
    testServer = null;
    tmdb.restore();
  });

  it("localizes top genres and the persona genre trait in Turkish, keeping English unchanged", async () => {
    const { jar, username } = await signUpTestUser(baseUrl(), "rcgenre");
    const film = await FILM.seed("Genre Recap Film");
    await db
      .update(filmTable)
      .set({
        runtime: 120,
        releaseYear: 2020,
        director: null,
        genres: [{ id: 878, name: "Science Fiction" }],
      })
      .where(eq(filmTable.id, film.id));
    for (let day = 1; day <= 10; day += 1) {
      await films.logId(jar, film.tmdbId, `2025-01-${String(day).padStart(2, "0")}`);
    }

    const trYear = await apiRequest(baseUrl(), `/api/users/${username}/year/2025?locale=tr`);
    expect(trYear.status).toBe(200);
    const trBody = (await trYear.json()) as {
      topGenres: { genre: string; count: number }[];
      persona: { traits: string[] } | null;
    };
    expect(trBody.topGenres).toEqual([{ genre: "Bilim Kurgu", count: 1 }]);
    expect(trBody.persona?.traits).toContain("Bilim Kurgu");
    expect(trBody.persona?.traits).not.toContain("Science Fiction");

    const enYear = await apiRequest(baseUrl(), `/api/users/${username}/year/2025`);
    expect(enYear.status).toBe(200);
    const enBody = (await enYear.json()) as {
      topGenres: { genre: string; count: number }[];
      persona: { traits: string[] } | null;
    };
    expect(enBody.topGenres).toEqual([{ genre: "Science Fiction", count: 1 }]);
    expect(enBody.persona?.traits).toContain("Science Fiction");

    const trMeta = await apiRequest(baseUrl(), `/api/public/meta/recap/${username}/2025?locale=tr`);
    expect(trMeta.status).toBe(200);
    expect(await trMeta.json()).toMatchObject({
      kind: "recap",
      title: `${username} · 2025 incelemesi`,
      description:
        "Interis'te 1 film ve 20 saat. En çok izlenen tür: Bilim Kurgu.",
    });

    const enMeta = await apiRequest(baseUrl(), `/api/public/meta/recap/${username}/2025`);
    expect(enMeta.status).toBe(200);
    expect(await enMeta.json()).toMatchObject({
      description:
        "1 film and 20 hours on Interis. Top genre: Science Fiction.",
    });

    const trStory = await apiRequest(
      baseUrl(),
      `/api/public/og/recap-story/${username}/2025.jpg?locale=tr`,
    );
    expect(trStory.status).toBe(200);
    expect(trStory.headers.get("content-type")).toBe("image/jpeg");
  });
});
