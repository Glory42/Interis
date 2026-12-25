import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import type { CookieJar } from "../../support/app/cookie-jar";
import { promoteToAdmin } from "../../support/factories/admin.factory";
import { seedTestFilm, seedTestSeries } from "../../support/factories/media.factory";
import { startTestServer, type RunningTestServer } from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { films } from "../../../src/modules/films/films.entity";
import { tvSeries } from "../../../src/modules/tv/tv.entity";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";
import { MediaTranslationService } from "../../../src/modules/media/services/media-translation.service";

type CacheSummary = {
  startedAt: string;
  memory: { hits: number; misses: number };
  titles: { movies: number; serials: number };
  unreferenced: { movies: number; serials: number };
  translations: {
    movies: { translated: number; total: number };
    serials: { translated: number; total: number };
  };
};

const originalFetch = globalThis.fetch;

const installTmdbFetch = () => {
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url,
    );
    if (url.hostname !== "api.themoviedb.org") {
      return originalFetch(input, init);
    }
    const [, , kind, rawId, sub] = url.pathname.split("/");
    const id = Number(rawId);
    if (kind === "movie" && sub === "credits") {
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
    if (kind === "movie") {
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
        genres: [],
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
    return Response.json({
      id,
      name: `English Series ${id}`,
      original_name: `English Series ${id}`,
      original_language: "en",
      poster_path: null,
      backdrop_path: null,
      first_air_date: "2020-01-01",
      last_air_date: null,
      overview: "English series overview",
      tagline: "English series tagline",
      genres: [],
      status: "Ended",
      number_of_seasons: 1,
      number_of_episodes: 1,
      created_by: [],
      networks: [],
      seasons: [],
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
  }) as typeof fetch;
};

describe("admin translation cache tools", () => {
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
  const json = async <T>(response: Response) => (await response.json()) as T;

  const makeAdmin = async (prefix: string) => {
    const admin = await signUpTestUser(getServer().baseUrl, prefix);
    await promoteToAdmin(admin.username);
    return admin;
  };

  const summary = async (jar: CookieJar) =>
    json<CacheSummary>(await send("/api/admin/cache", "GET", undefined, jar));

  const overlayRows = async (mediaType: "movie" | "tv", tmdbId: number) =>
    db
      .select()
      .from(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, mediaType),
          eq(mediaTranslations.tmdbId, tmdbId),
        ),
      );

  const saveOverlay = (mediaType: "movie" | "tv", tmdbId: number) =>
    MediaTranslationService.saveTranslations(mediaType, tmdbId, {
      tr: { title: `Türkçe ${tmdbId}`, overview: "Özet", tagline: null },
    });

  it("includes Turkish translation coverage in the cache summary", async () => {
    const admin = await makeAdmin("trsummary");
    const before = await summary(admin.jar);
    const translated = await seedTestFilm("Translated coverage film");
    const untranslated = await seedTestFilm("Untranslated coverage film", { translated: false });
    await saveOverlay("movie", translated.tmdbId);

    const after = await summary(admin.jar);
    expect(after.titles.movies - before.titles.movies).toBe(2);
    expect(after.translations.movies.translated - before.translations.movies.translated).toBe(1);
    expect(after.translations.movies.total - before.translations.movies.total).toBe(2);
    expect(after.translations.movies.total).toBe(after.titles.movies);
    expect(await overlayRows("movie", untranslated.tmdbId)).toHaveLength(0);
  });

  it("backfills missing overlays for one bounded batch and writes one audit entry", async () => {
    const admin = await makeAdmin("trbackfill");
    const film = await seedTestFilm("Backfill film", { translated: false });
    await db
      .update(films)
      .set({ cachedAt: new Date("1899-01-01T00:00:00Z") })
      .where(eq(films.id, film.id));
    const series = await seedTestSeries("Backfill series", { translated: false });
    await db
      .update(tvSeries)
      .set({ cachedAt: new Date("1897-01-01T00:00:00Z") })
      .where(eq(tvSeries.id, series.id));

    const nonAdmin = await signUpTestUser(getServer().baseUrl, "trnonadmin");
    expect(
      (
        await send(
          "/api/admin/cache/backfill-translations",
          "POST",
          { kind: "movie", limit: 1 },
          nonAdmin.jar,
        )
      ).status,
    ).toBe(403);
    expect(
      (await send("/api/admin/cache/backfill-translations", "POST", { kind: "movie" })).status,
    ).toBe(401);
    expect(
      (
        await send(
          "/api/admin/cache/backfill-translations",
          "POST",
          { kind: "movie", limit: 26 },
          admin.jar,
        )
      ).status,
    ).toBe(400);

    const filmResponse = await send(
      "/api/admin/cache/backfill-translations",
      "POST",
      { kind: "movie", limit: 1 },
      admin.jar,
    );
    expect(filmResponse.status).toBe(200);
    const filmResult = await json<{
      refreshed: number;
      remaining: number;
      titles: Array<{ id: number; ok: boolean }>;
    }>(filmResponse);
    expect(filmResult.refreshed).toBeGreaterThanOrEqual(1);
    expect(typeof filmResult.remaining).toBe("number");
    expect(filmResult.titles).toHaveLength(1);
    expect(filmResult.titles[0]?.id).toBe(film.id);
    expect(filmResult.titles[0]?.ok).toBe(true);
    expect(await overlayRows("movie", film.tmdbId)).toMatchObject([
      { locale: "tr", title: `Türkçe Film ${film.tmdbId}` },
    ]);

    const seriesResponse = await send(
      "/api/admin/cache/backfill-translations",
      "POST",
      { kind: "serial", limit: 5 },
      admin.jar,
    );
    expect(seriesResponse.status).toBe(200);
    expect(await overlayRows("tv", series.tmdbId)).toHaveLength(1);

    const audit = await json<{ items: Array<{ action: string; targetType: string; targetLabel: string }> }>(
      await send(`/api/admin/audit?actor=${admin.username}`, "GET", undefined, admin.jar),
    );
    expect(audit.items[0]).toMatchObject({
      action: "cache.backfill_translations",
      targetType: "serial",
    });
    expect(audit.items[0]?.targetLabel).toContain("refreshed");
  });

  it("refreshes translations when refresh-oldest refreshes a cached title", async () => {
    const admin = await makeAdmin("trrefresh");
    const film = await seedTestFilm("Old film without overlay", { translated: false });
    await db
      .update(films)
      .set({ cachedAt: new Date("1898-01-01T00:00:00Z") })
      .where(eq(films.id, film.id));

    const response = await send(
      "/api/admin/cache/refresh-oldest",
      "POST",
      { kind: "movie" },
      admin.jar,
    );
    expect(response.status).toBe(200);
    const { titles } = await json<{ titles: Array<{ id: number; ok: boolean }> }>(response);
    expect(titles.find((title) => title.id === film.id)?.ok).toBe(true);
    expect(await overlayRows("movie", film.tmdbId)).toMatchObject([
      { locale: "tr", title: `Türkçe Film ${film.tmdbId}` },
    ]);
  });

  it("deletes overlays when an admin deletes a film or series", async () => {
    const admin = await makeAdmin("trdelete");
    const film = await seedTestFilm("Delete overlay film");
    const series = await seedTestSeries("Delete overlay series");
    await saveOverlay("movie", film.tmdbId);
    await saveOverlay("tv", series.tmdbId);

    expect((await send(`/api/admin/movies/${film.id}`, "DELETE", undefined, admin.jar)).status).toBe(200);
    expect((await send(`/api/admin/serials/${series.id}`, "DELETE", undefined, admin.jar)).status).toBe(200);
    expect(await overlayRows("movie", film.tmdbId)).toHaveLength(0);
    expect(await overlayRows("tv", series.tmdbId)).toHaveLength(0);
  });

  it("deletes overlays when the cache purge removes unreferenced titles", async () => {
    const admin = await makeAdmin("trpurge");
    const film = await seedTestFilm("Purge overlay film");
    const series = await seedTestSeries("Purge overlay series");
    await saveOverlay("movie", film.tmdbId);
    await saveOverlay("tv", series.tmdbId);

    const response = await send(
      "/api/admin/cache/purge",
      "POST",
      { adminPassword: admin.password },
      admin.jar,
    );
    expect(response.status).toBe(200);
    expect(await overlayRows("movie", film.tmdbId)).toHaveLength(0);
    expect(await overlayRows("tv", series.tmdbId)).toHaveLength(0);
  });
});
