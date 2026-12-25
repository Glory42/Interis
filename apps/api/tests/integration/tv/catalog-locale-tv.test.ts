import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import { seedTestSeries } from "../../support/factories/media.factory";
import {
  seriesKinds,
  tmdb,
  type SeriesKind,
} from "../../support/tv-catalog-tmdb-mock";
import {
  startTestServer,
  type RunningTestServer,
} from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";
import { MediaTranslationService } from "../../../src/modules/media/services/media-translation.service";
import { tvSeries } from "../../../src/modules/tv/tv.entity";

const translationRowsFor = (seriesTmdbId: number) =>
  db
    .select({ id: mediaTranslations.id })
    .from(mediaTranslations)
    .where(
      and(
        eq(mediaTranslations.mediaType, "tv"),
        eq(mediaTranslations.tmdbId, seriesTmdbId),
      ),
    );

const seedSeries = async (
  title: string,
  options: { translated?: boolean; kind?: SeriesKind } = {},
) => {
  const series = await seedTestSeries(title, { translated: options.translated ?? false });
  await db
    .update(tvSeries)
    .set({ overview: "English series overview", tagline: "English series tagline", genres: [{ id: 18, name: "Drama" }] })
    .where(eq(tvSeries.id, series.id));
  if (options.kind) seriesKinds.set(series.tmdbId, options.kind);
  return series;
};

describe("catalog reads with ?locale=tr (series)", () => {
  let testServer: RunningTestServer | null = null;
  const baseUrl = () => {
    if (!testServer) throw new Error("Test server is not running");
    return testServer.baseUrl;
  };

  beforeAll(async () => {
    testServer = await startTestServer();
  });

  afterAll(async () => {
    if (testServer) await testServer.close();
    testServer = null;
    tmdb.restore();
  });

  it("localizes search, recent and trending with English fallback and original-language safety", async () => {
    const search = async (path: string, headers?: Record<string, string>) =>
      (await (await apiRequest(baseUrl(), path, { headers })).json()) as Array<{
        name: string;
        overview?: string;
        translationFallback: boolean;
      }>;

    expect((await search("/api/serials/search?query=locale-tv-translated&locale=tr"))[0]).toMatchObject({
      name: "Türkçe Dizi Arama",
      overview: "Türkçe dizi arama özeti",
      translationFallback: false,
    });
    expect((await search("/api/serials/search?query=locale-tv-missing&locale=tr"))[0]).toMatchObject({
      name: "English Missing Show",
      translationFallback: true,
    });
    expect((await search("/api/serials/search?query=locale-tv-foreign&locale=tr"))[0]).toMatchObject({
      name: "Spirited Show",
      translationFallback: true,
    });
    expect(
      await search("/api/serials/search?query=locale-tv-translated", {
        "accept-language": "tr-TR",
      }),
    ).toEqual([expect.objectContaining({ name: "English Show", translationFallback: false })]);
    expect((await search("/api/serials/search?query=locale-tv-translated&locale=de"))[0]?.name).toBe(
      "English Show",
    );

    const recentTr = (await (await apiRequest(baseUrl(), "/api/serials/recent?locale=tr")).json()) as Array<{
      name: string;
      translationFallback: boolean;
    }>;
    expect(recentTr[0]).toMatchObject({ name: "Türkçe Yayında", translationFallback: false });
    const recentEn = (await (await apiRequest(baseUrl(), "/api/serials/recent")).json()) as Array<{
      name: string;
    }>;
    expect(recentEn[0]?.name).toBe("English On Air");

    const trendingTr = (await (
      await apiRequest(baseUrl(), "/api/serials/trending?locale=tr")
    ).json()) as Array<{ title: string; translationFallback: boolean }>;
    expect(trendingTr[0]).toMatchObject({ title: "Türkçe Trend Dizi", translationFallback: false });

    const recentInvalid = (await (
      await apiRequest(baseUrl(), "/api/serials/recent?locale=de")
    ).json()) as Array<{ name: string }>;
    expect(recentInvalid[0]?.name).toBe("English On Air");
    const recentHeader = (await (
      await apiRequest(baseUrl(), "/api/serials/recent", {
        headers: { "accept-language": "tr-TR" },
      })
    ).json()) as Array<{ name: string }>;
    expect(recentHeader[0]?.name).toBe("English On Air");
  });

  it("localizes series detail, season names, episode review context, and writes no translations on GET", async () => {
    const translated = await seedSeries("Detail Series", { kind: "translated" });
    const { jar } = await signUpTestUser(baseUrl(), "catalogtv");
    const reviewResponse = await apiRequest(
      baseUrl(),
      `/api/serials/${translated.tmdbId}/seasons/1/episodes/1/review`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: "Great episode.", containsSpoilers: false }),
      },
      jar,
    );
    expect(reviewResponse.status).toBe(200);
    // The review write path may populate overlays; clear them so the GET proves read-only behavior.
    await MediaTranslationService.deleteForTmdbIds("tv", [translated.tmdbId]);

    const response = await apiRequest(
      baseUrl(),
      `/api/serials/${translated.tmdbId}/detail?locale=tr`,
      {},
      jar,
    );
    expect(response.status).toBe(200);
    const detail = (await response.json()) as {
      series: {
        title: string;
        overview: string;
        tagline: string;
        genres: { id: number; name: string }[];
        translationFallback: boolean;
        seasons: Array<{ name: string }>;
      };
      similar: Array<{ title: string; translationFallback: boolean }>;
      reviews: Array<{ context: { episodeName: string | null; translationFallback?: boolean } | null }>;
    };
    expect(detail.series).toMatchObject({
      title: `Türkçe Dizi ${translated.tmdbId}`,
      overview: "Türkçe dizi özeti",
      tagline: "Türkçe dizi sloganı",
      genres: [{ id: 18, name: "Dram" }],
      translationFallback: false,
    });
    expect(detail.series.seasons[0]).toMatchObject({
      name: "1. Sezon",
      translationFallback: false,
    });
    expect(detail.similar[0]).toMatchObject({
      title: `Türkçe Benzer Dizi ${translated.tmdbId}`,
      translationFallback: false,
    });
    expect(detail.reviews.find((review) => review.context !== null)?.context).toMatchObject({
      episodeName: "Türkçe 1. Bölüm",
      translationFallback: false,
    });
    expect(await translationRowsFor(translated.tmdbId)).toHaveLength(0);

    const invalidDetail = (await (
      await apiRequest(baseUrl(), `/api/serials/${translated.tmdbId}/detail?locale=de`)
    ).json()) as { series: { title: string; translationFallback: boolean } };
    expect(invalidDetail.series).toMatchObject({
      title: "Detail Series",
      translationFallback: false,
    });
    const headerDetail = (await (
      await apiRequest(baseUrl(), `/api/serials/${translated.tmdbId}/detail`, {
        headers: { "accept-language": "tr-TR" },
      })
    ).json()) as { series: { title: string } };
    expect(headerDetail.series.title).toBe("Detail Series");

    const missing = await seedSeries("Missing Series", { kind: "missing" });
    const missingReview = await apiRequest(
      baseUrl(),
      `/api/serials/${missing.tmdbId}/seasons/1/episodes/1/review`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: "Missing episode review.", containsSpoilers: false }),
      },
      jar,
    );
    expect(missingReview.status).toBe(200);
    const missingDetail = (await (
      await apiRequest(baseUrl(), `/api/serials/${missing.tmdbId}/detail?locale=tr`, {}, jar)
    ).json()) as {
      series: {
        title: string;
        overview: string;
        translationFallback: boolean;
        seasons: Array<{ name: string; translationFallback?: boolean }>;
      };
      reviews: Array<{ context: { episodeName: string | null; translationFallback?: boolean } | null }>;
    };
    expect(missingDetail.series).toMatchObject({
      title: "Missing Series",
      overview: "English series overview",
      translationFallback: true,
    });
    expect(missingDetail.series.seasons[0]).toMatchObject({
      name: "Season 1",
      translationFallback: true,
    });
    expect(missingDetail.reviews.find((review) => review.context !== null)?.context).toMatchObject({
      episodeName: "Episode 1 One",
      translationFallback: true,
    });
    expect(await translationRowsFor(missing.tmdbId)).toHaveLength(0);

    const overlay = await seedSeries("Overlay Series", {
      translated: true,
      kind: "failing",
    });
    const overlayDetail = (await (
      await apiRequest(baseUrl(), `/api/serials/${overlay.tmdbId}/detail?locale=tr`)
    ).json()) as { series: { title: string; overview: string; translationFallback: boolean } };
    expect(overlayDetail.series).toMatchObject({
      title: "Overlay Series (TR)",
      overview: "English series overview",
      translationFallback: true,
    });
  });

  it("localizes season details with fallback flags and get-by-id from overlays", async () => {
    const translated = await seedSeries("Season Series", { kind: "translated" });
    const season = (await (
      await apiRequest(baseUrl(), `/api/serials/${translated.tmdbId}/seasons/1?locale=tr`)
    ).json()) as {
      season: { name: string; overview: string | null; translationFallback: boolean };
      episodes: Array<{ name: string; overview: string | null; translationFallback: boolean }>;
    };
    expect(season.season).toMatchObject({
      name: "1. Sezon",
      overview: "Türkçe sezon özeti",
      translationFallback: false,
    });
    expect(season.episodes[0]).toMatchObject({
      name: "Türkçe 1. Bölüm",
      overview: "Türkçe bölüm özeti",
      translationFallback: false,
    });

    const invalidSeason = (await (
      await apiRequest(baseUrl(), `/api/serials/${translated.tmdbId}/seasons/1?locale=de`)
    ).json()) as {
      season: { name: string; translationFallback: boolean };
      episodes: Array<{ name: string; translationFallback: boolean }>;
    };
    expect(invalidSeason.season).toMatchObject({
      name: "Season 1",
      translationFallback: false,
    });
    expect(invalidSeason.episodes[0]).toMatchObject({
      name: "Episode 1 One",
      translationFallback: false,
    });

    const missing = await seedSeries("Missing Season Series", { kind: "missing" });
    const missingSeason = (await (
      await apiRequest(baseUrl(), `/api/serials/${missing.tmdbId}/seasons/1?locale=tr`)
    ).json()) as {
      season: { name: string; translationFallback: boolean };
      episodes: Array<{ name: string; translationFallback: boolean }>;
    };
    expect(missingSeason.season).toMatchObject({ name: "Season 1", translationFallback: true });
    expect(missingSeason.episodes[0]).toMatchObject({
      name: "Episode 1 One",
      translationFallback: true,
    });

    const overlay = await seedTestSeries("Get By Id Series");
    await db
      .update(tvSeries)
      .set({ genres: [{ id: 18, name: "Drama" }] })
      .where(eq(tvSeries.id, overlay.id));
    const body = (await (
      await apiRequest(baseUrl(), `/api/serials/${overlay.tmdbId}?locale=tr`)
    ).json()) as { title: string; genres: { id: number; name: string }[]; translationFallback: boolean };
    expect(body).toMatchObject({
      title: "Get By Id Series (TR)",
      genres: [{ id: 18, name: "Dram" }],
      translationFallback: false,
    });

    const missingOverlay = await seedSeries("Get By Id Missing Series");
    const missingBody = (await (
      await apiRequest(baseUrl(), `/api/serials/${missingOverlay.tmdbId}?locale=tr`)
    ).json()) as { title: string; translationFallback: boolean };
    expect(missingBody).toMatchObject({
      title: "Get By Id Missing Series",
      translationFallback: true,
    });
    expect(await translationRowsFor(missingOverlay.tmdbId)).toHaveLength(0);
  });
  it("verifies foreign-original series detail and season text against the original language", async () => {
    const foreign = await seedSeries("Foreign Series", { kind: "foreign" });
    const detail = (await (
      await apiRequest(baseUrl(), `/api/serials/${foreign.tmdbId}/detail?locale=tr`)
    ).json()) as {
      series: {
        title: string;
        overview: string;
        tagline: string;
        translationFallback: boolean;
        seasons: Array<{ name: string; translationFallback?: boolean }>;
      };
    };
    expect(detail.series).toMatchObject({
      title: "Ruhların Kaçışı Dizisi",
      overview: "English series overview",
      tagline: "English series tagline",
      translationFallback: true,
    });
    expect(detail.series.overview).not.toContain("千尋");
    expect(detail.series.seasons[0]).toMatchObject({
      name: "Season 1",
      translationFallback: true,
    });

    const season = (await (
      await apiRequest(baseUrl(), `/api/serials/${foreign.tmdbId}/seasons/1?locale=tr`)
    ).json()) as {
      season: { name: string; overview: string | null; translationFallback: boolean };
      episodes: Array<{ name: string; overview: string | null; translationFallback: boolean }>;
    };
    expect(season.season).toMatchObject({
      name: "Season 1",
      overview: "English season overview",
      translationFallback: true,
    });
    expect(season.episodes[0]).toMatchObject({
      name: "Episode 1 One",
      overview: "English episode overview",
      translationFallback: true,
    });
  });

});
