import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import { seedTestSeries } from "../../support/factories/media.factory";
import {
  archiveMissingId,
  archiveTranslatedId,
  seriesKinds,
  tmdb,
} from "../../support/tv-catalog-tmdb-mock";
import {
  startTestServer,
  type RunningTestServer,
} from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";
import { tvSeries } from "../../../src/modules/tv/tv.entity";
import { MediaTranslationService } from "../../../src/modules/media/services/media-translation.service";
import { getArchiveFromLocalCache } from "../../../src/modules/tv/services/archive/tv-archive-local.service";

const seedArchiveSeries = async (title: string, translated = false) => {
  const series = await seedTestSeries(title, { translated });
  await db
    .update(tvSeries)
    .set({ genres: [{ id: 18, name: "Drama" }] })
    .where(eq(tvSeries.id, series.id));
  return series;
};

describe("series archive and up-next with ?locale=tr", () => {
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

  it("localizes archive items, flags and genres and accepts localized or English genre filters", async () => {
    const defaultArchive = (await (
      await apiRequest(
        baseUrl(),
        "/api/serials/archive?locale=tr&sort=first_air_desc&period=all_time",
      )
    ).json()) as {
      items: Array<{ tmdbId: number; title: string; genres: { name: string }[]; translationFallback: boolean }>;
      availableGenres: Array<{ name: string }>;
    };
    expect(defaultArchive.items.find((item) => item.tmdbId === archiveTranslatedId)).toMatchObject({
      title: "Türkçe Dizi Arşiv",
      genres: [{ id: 18, name: "Dram" }],
      translationFallback: false,
    });
    expect(defaultArchive.items.find((item) => item.tmdbId === archiveMissingId)).toMatchObject({
      title: "English Series Archive Two",
      translationFallback: true,
    });
    expect(defaultArchive.availableGenres.map((genre) => genre.name)).toEqual(["Dram", "Komedi"]);

    const filtered = (await (
      await apiRequest(
        baseUrl(),
        "/api/serials/archive?locale=tr&sort=first_air_desc&period=all_time&genre=Drama",
      )
    ).json()) as { selectedGenre: string; items: Array<{ genres: { name: string }[] }> };
    expect(filtered.selectedGenre).toBe("Dram");
    expect(filtered.items.length).toBeGreaterThan(0);
    expect(
      filtered.items.every((item) => item.genres.some((genre) => genre.name === "Dram")),
    ).toBe(true);
    expect(
      tmdb.calls.some(
        (call) =>
          call.includes("/discover/tv") &&
          call.includes("with_genres=18") &&
          call.includes("language=tr-TR"),
      ),
    ).toBe(true);

    const localizedFilter = (await (
      await apiRequest(
        baseUrl(),
        "/api/serials/archive?locale=tr&sort=first_air_desc&period=all_time&genre=Dram",
      )
    ).json()) as { selectedGenre: string };
    expect(localizedFilter.selectedGenre).toBe("Dram");
    const rows = await db
      .select({ id: mediaTranslations.id })
      .from(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, "tv"),
          eq(mediaTranslations.tmdbId, archiveTranslatedId),
        ),
      );
    expect(rows).toHaveLength(0);
  });

  it("localizes series watch provider names with English fallback", async () => {
    const series = await seedTestSeries("Provider Series");
    const tr = (await (
      await apiRequest(
        baseUrl(),
        `/api/serials/${series.tmdbId}/watch-providers?locale=tr`,
      )
    ).json()) as { flatrate: Array<{ name: string }> };
    expect(tr.flatrate.map((provider) => provider.name)).toEqual(["TR Dizi Yayın"]);
    const en = (await (
      await apiRequest(baseUrl(), `/api/serials/${series.tmdbId}/watch-providers`)
    ).json()) as { flatrate: Array<{ name: string }> };
    expect(en.flatrate.map((provider) => provider.name)).toEqual(["TV Stream"]);
  });

  it("sorts local archive items by localized titles with locale collation", async () => {
    const titlePairs: Array<[string, string]> = [
      ["Çilek Dizi", "Çilek Dizi"],
      ["Ihlamur Dizi", "Ihlamur Dizi"],
      ["İncir Dizi", "İncir Dizi"],
      ["Elma Dizi", "Elma Dizi"],
    ];
    const seeded = await Promise.all(
      titlePairs.map(async ([canonical, localized]) => {
        const series = await seedArchiveSeries(canonical);
        await MediaTranslationService.saveTranslations("tv", series.tmdbId, {
          tr: { title: localized },
        });
        return series;
      }),
    );
    const seededIds = new Set(seeded.map((series) => series.tmdbId));
    const result = await getArchiveFromLocalCache({
      selectedGenre: "Dram",
      selectedLanguage: null,
      selectedPeriod: "all_time",
      sortBy: "title_asc",
      page: 1,
      limit: 100000,
      viewerUserId: null,
      locale: "tr",
    });
    const ours = result.items.filter((item) => seededIds.has(item.tmdbId));
    expect(ours).toHaveLength(4);
    const expected = [...ours]
      .sort((left, right) => new Intl.Collator("tr").compare(left.title, right.title))
      .map((item) => item.tmdbId);
    expect(ours.map((item) => item.tmdbId)).toEqual(expected);
    expect(ours.every((item) => item.translationFallback === false)).toBe(true);
  });

  it("localizes up-next series titles and episode names with fallback flags", async () => {
    const series = await seedTestSeries("Up Next Show");
    seriesKinds.set(series.tmdbId, "upnext");
    await db
      .update(tvSeries)
      .set({ numberOfEpisodes: 2 })
      .where(eq(tvSeries.id, series.id));
    const { jar } = await signUpTestUser(baseUrl(), "upnexttr");

    const interaction = await apiRequest(
      baseUrl(),
      `/api/serials/${series.tmdbId}/interaction`,
      {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ watchStatus: "watching" }),
      },
      jar,
    );
    expect(interaction.status).toBe(200);

    const response = await apiRequest(baseUrl(), "/api/serials/up-next?locale=tr", {}, jar);
    expect(response.status).toBe(200);
    const body = (await response.json()) as {
      upNext: Array<{
        series: { tmdbId: number; title: string; translationFallback: boolean };
        episode: { name: string; translationFallback: boolean };
      }>;
    };
    const item = body.upNext.find((entry) => entry.series.tmdbId === series.tmdbId);
    expect(item).toMatchObject({
      series: { title: "Up Next Show (TR)", translationFallback: false },
      episode: { name: "Türkçe 1. Bölüm", translationFallback: false },
    });

    const english = (await (
      await apiRequest(baseUrl(), "/api/serials/up-next", {}, jar)
    ).json()) as typeof body;
    const englishItem = english.upNext.find((entry) => entry.series.tmdbId === series.tmdbId);
    expect(englishItem).toMatchObject({
      series: { title: "Up Next Show", translationFallback: false },
      episode: { name: "Episode 1 One", translationFallback: false },
    });
  });
});
