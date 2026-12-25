import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { apiRequest } from "../../support/app/http-client";
import { signUpTestUser } from "../../support/app/auth-flow";
import { seedTestFilm } from "../../support/factories/media.factory";
import {
  archiveMissingId,
  archiveTranslatedId,
  filmKinds,
  tmdb,
  type FilmKind,
} from "../../support/film-catalog-tmdb-mock";
import {
  startTestServer,
  type RunningTestServer,
} from "../../support/app/test-server";
import { db } from "../../../src/infrastructure/database/db";
import { films } from "../../../src/modules/films/films.entity";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";
import { MediaTranslationService } from "../../../src/modules/media/services/media-translation.service";
import { getArchiveFromLocalCatalog } from "../../../src/modules/films/services/archive/films-archive-local.service";

const translationRowsFor = (movieTmdbId: number) =>
  db
    .select({ id: mediaTranslations.id })
    .from(mediaTranslations)
    .where(
      and(
        eq(mediaTranslations.mediaType, "movie"),
        eq(mediaTranslations.tmdbId, movieTmdbId),
      ),
    );

const seedFilm = async (
  title: string,
  options: { translated?: boolean; kind?: FilmKind; genres?: { id: number; name: string }[] } = {},
) => {
  const film = await seedTestFilm(title, { translated: options.translated ?? false });
  await db
    .update(films)
    .set({
      overview: "English overview",
      tagline: "English tagline",
      originalTitle: "Original Film",
      genres: options.genres ?? [{ id: 18, name: "Drama" }],
    })
    .where(eq(films.id, film.id));
  if (options.kind) filmKinds.set(film.tmdbId, options.kind);
  return film;
};

describe("catalog reads with ?locale=tr (films)", () => {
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

  it("localizes search, recent and trending; defaults and invalid locales stay English", async () => {
    const search = async (path: string, headers?: Record<string, string>) => {
      const response = await apiRequest(baseUrl(), path, { headers });
      expect(response.status).toBe(200);
      return (await response.json()) as Array<{
        title: string;
        overview?: string;
        translationFallback: boolean;
      }>;
    };

    expect((await search("/api/movies/search?query=locale-film-translated&locale=tr"))[0]).toMatchObject({
      title: "Türkçe Arama",
      overview: "Türkçe arama özeti",
      translationFallback: false,
    });
    expect((await search("/api/movies/search?query=locale-film-missing&locale=tr"))[0]).toMatchObject({
      title: "English Missing",
      translationFallback: true,
    });
    expect((await search("/api/movies/search?query=locale-film-foreign&locale=tr"))[0]).toMatchObject({
      title: "Spirited Away",
      translationFallback: true,
    });
    expect((await search("/api/movies/search?query=locale-film-foreign-translated&locale=tr"))[0]).toMatchObject({
      title: "Türkçe Yabancı",
      translationFallback: false,
    });
    expect(
      await search("/api/movies/search?query=locale-film-translated", {
        "accept-language": "tr-TR",
      }),
    ).toEqual([expect.objectContaining({ title: "English Search", translationFallback: false })]);
    expect((await search("/api/movies/search?query=locale-film-translated&locale=de"))[0]?.title).toBe(
      "English Search",
    );

    const recentTr = (await (await apiRequest(baseUrl(), "/api/movies/recent?locale=tr")).json()) as Array<{
      title: string;
      translationFallback: boolean;
    }>;
    expect(recentTr[0]).toMatchObject({ title: "Türkçe Vizyonda", translationFallback: false });
    const recentEn = (await (await apiRequest(baseUrl(), "/api/movies/recent")).json()) as Array<{
      title: string;
    }>;
    expect(recentEn[0]?.title).toBe("English Now Playing");

    const trendingTr = (await (
      await apiRequest(baseUrl(), "/api/movies/trending?locale=tr")
    ).json()) as Array<{ title: string; translationFallback: boolean }>;
    expect(trendingTr[0]).toMatchObject({ title: "Türkçe Trend", translationFallback: false });

    const recentInvalid = (await (
      await apiRequest(baseUrl(), "/api/movies/recent?locale=de")
    ).json()) as Array<{ title: string }>;
    expect(recentInvalid[0]?.title).toBe("English Now Playing");
    const recentHeader = (await (
      await apiRequest(baseUrl(), "/api/movies/recent", {
        headers: { "accept-language": "tr-TR" },
      })
    ).json()) as Array<{ title: string }>;
    expect(recentHeader[0]?.title).toBe("English Now Playing");
    const trendingInvalid = (await (
      await apiRequest(baseUrl(), "/api/movies/trending?locale=de")
    ).json()) as Array<{ title: string }>;
    expect(trendingInvalid[0]?.title).toBe("English Trend");
  });

  it("localizes detail from TMDB translations and DB overlay fallback, never writes on GET", async () => {
    const translated = await seedFilm("Translated Detail", { kind: "translated" });
    const response = await apiRequest(baseUrl(), `/api/movies/${translated.tmdbId}/detail?locale=tr`);
    expect(response.status).toBe(200);
    const detail = (await response.json()) as {
      movie: { title: string; overview: string; tagline: string; genres: { id: number; name: string }[]; translationFallback: boolean };
      similar: Array<{ title: string; translationFallback: boolean }>;
    };
    expect(detail.movie).toMatchObject({
      title: `Türkçe Film ${translated.tmdbId}`,
      overview: "Türkçe film özeti",
      tagline: "Türkçe slogan",
      genres: [{ id: 18, name: "Dram" }],
      translationFallback: false,
    });
    expect(detail.similar[0]).toMatchObject({
      title: `Türkçe Benzer ${translated.tmdbId}`,
      translationFallback: false,
    });
    expect(await translationRowsFor(translated.tmdbId)).toHaveLength(0);

    const invalidDetail = (await (
      await apiRequest(baseUrl(), `/api/movies/${translated.tmdbId}/detail?locale=de`)
    ).json()) as { movie: { title: string; translationFallback: boolean } };
    expect(invalidDetail.movie).toMatchObject({
      title: "Translated Detail",
      translationFallback: false,
    });
    const headerDetail = (await (
      await apiRequest(baseUrl(), `/api/movies/${translated.tmdbId}/detail`, {
        headers: { "accept-language": "tr-TR" },
      })
    ).json()) as { movie: { title: string } };
    expect(headerDetail.movie.title).toBe("Translated Detail");

    const missing = await seedFilm("Missing Detail", { kind: "missing" });
    const missingDetail = (await (
      await apiRequest(baseUrl(), `/api/movies/${missing.tmdbId}/detail?locale=tr`)
    ).json()) as { movie: { title: string; overview: string; translationFallback: boolean } };
    expect(missingDetail.movie).toMatchObject({
      title: "Missing Detail",
      overview: "English overview",
      translationFallback: true,
    });

    const overlay = await seedTestFilm("Overlay Film");
    await db
      .update(films)
      .set({ overview: "English overview", genres: [{ id: 18, name: "Drama" }] })
      .where(eq(films.id, overlay.id));
    filmKinds.set(overlay.tmdbId, "failing");
    const overlayDetail = (await (
      await apiRequest(baseUrl(), `/api/movies/${overlay.tmdbId}/detail?locale=tr`)
    ).json()) as { movie: { title: string; overview: string; translationFallback: boolean } };
    expect(overlayDetail.movie).toMatchObject({
      title: "Overlay Film (TR)",
      overview: "English overview",
      translationFallback: true,
    });

    const mixed = await seedFilm("Mixed Foreign Film", { kind: "foreignMixed" });
    const mixedDetail = (await (
      await apiRequest(baseUrl(), `/api/movies/${mixed.tmdbId}/detail?locale=tr`)
    ).json()) as { movie: { title: string; overview: string; translationFallback: boolean } };
    expect(mixedDetail.movie).toMatchObject({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      translationFallback: true,
    });
    expect(mixedDetail.movie.overview).not.toContain("千尋");

    const foreign = await seedFilm("Foreign Fallback Film", { kind: "foreignFallback" });
    await db
      .update(films)
      .set({ overview: "English foreign overview" })
      .where(eq(films.id, foreign.id));
    const foreignDetail = (await (
      await apiRequest(baseUrl(), `/api/movies/${foreign.tmdbId}/detail?locale=tr`)
    ).json()) as { movie: { title: string; overview: string; translationFallback: boolean } };
    expect(foreignDetail.movie).toMatchObject({
      title: "Foreign Fallback Film",
      overview: "English foreign overview",
      translationFallback: true,
    });
  });

  it("localizes get-by-id from overlays, localizes providers and ignores locale on non-media subroutes", async () => {
    const overlay = await seedTestFilm("Get By Id Film");
    await db
      .update(films)
      .set({ genres: [{ id: 18, name: "Drama" }] })
      .where(eq(films.id, overlay.id));
    const body = (await (
      await apiRequest(baseUrl(), `/api/movies/${overlay.tmdbId}?locale=tr`)
    ).json()) as { title: string; genres: { id: number; name: string }[]; translationFallback: boolean };
    expect(body).toMatchObject({
      title: "Get By Id Film (TR)",
      genres: [{ id: 18, name: "Dram" }],
      translationFallback: false,
    });

    const missing = await seedFilm("Get By Id Missing");
    const missingBody = (await (
      await apiRequest(baseUrl(), `/api/movies/${missing.tmdbId}?locale=tr`)
    ).json()) as { title: string; translationFallback: boolean };
    expect(missingBody).toMatchObject({ title: "Get By Id Missing", translationFallback: true });
    expect(await translationRowsFor(missing.tmdbId)).toHaveLength(0);

    const invalidTitle = (await (
      await apiRequest(baseUrl(), `/api/movies/${missing.tmdbId}?locale=de`)
    ).json()) as { title: string; translationFallback: boolean };
    expect(invalidTitle).toMatchObject({
      title: "Get By Id Missing",
      translationFallback: false,
    });
    const headerTitle = (await (
      await apiRequest(baseUrl(), `/api/movies/${missing.tmdbId}`, {
        headers: { "accept-language": "tr-TR" },
      })
    ).json()) as { title: string };
    expect(headerTitle.title).toBe("Get By Id Missing");

    const providers = (await (
      await apiRequest(baseUrl(), `/api/movies/${missing.tmdbId}/watch-providers?locale=tr`)
    ).json()) as { flatrate: Array<{ name: string }> };
    expect(providers.flatrate.map((provider) => provider.name)).toEqual(["TR Yayın"]);
    const providersEn = (await (
      await apiRequest(baseUrl(), `/api/movies/${missing.tmdbId}/watch-providers`)
    ).json()) as { flatrate: Array<{ name: string }> };
    expect(providersEn.flatrate.map((provider) => provider.name)).toEqual(["English Stream"]);
    const providersInvalid = (await (
      await apiRequest(baseUrl(), `/api/movies/${missing.tmdbId}/watch-providers?locale=de`)
    ).json()) as { flatrate: Array<{ name: string }> };
    expect(providersInvalid.flatrate.map((provider) => provider.name)).toEqual([
      "English Stream",
    ]);

    const { jar } = await signUpTestUser(baseUrl(), "catalogfilm");
    for (const suffix of ["reviews", "logs", "following"]) {
      const response = await apiRequest(
        baseUrl(),
        `/api/movies/${missing.tmdbId}/${suffix}?locale=tr`,
        {},
        jar,
      );
      expect(response.status).toBe(200);
    }
    expect(await translationRowsFor(missing.tmdbId)).toHaveLength(0);
  });

  it("localizes archive items, flags and genres, and accepts localized or English genre filters", async () => {
    const defaultArchive = (await (
      await apiRequest(baseUrl(), "/api/movies/archive?locale=tr&sort=release_desc&period=all_time")
    ).json()) as {
      items: Array<{ tmdbId: number; title: string; genres: { id: number; name: string }[]; translationFallback: boolean }>;
      availableGenres: Array<{ id: number; name: string }>;
    };
    expect(defaultArchive.items.find((item) => item.tmdbId === archiveTranslatedId)).toMatchObject({
      title: "Türkçe Arşiv",
      genres: [{ id: 18, name: "Dram" }],
      translationFallback: false,
    });
    expect(defaultArchive.items.find((item) => item.tmdbId === archiveMissingId)).toMatchObject({
      title: "English Archive Two",
      translationFallback: true,
    });
    expect(defaultArchive.availableGenres.map((genre) => genre.name)).toEqual(["Dram", "Komedi"]);

    const filtered = (await (
      await apiRequest(baseUrl(), "/api/movies/archive?locale=tr&sort=release_desc&period=all_time&genre=Drama")
    ).json()) as { selectedGenre: string; items: Array<{ tmdbId: number; genres: { name: string }[] }> };
    expect(filtered.selectedGenre).toBe("Dram");
    expect(filtered.items.length).toBeGreaterThan(0);
    expect(filtered.items.every((item) => item.genres.some((genre) => genre.name === "Dram"))).toBe(true);
    expect(tmdb.calls.some((call) => call.includes("/discover/movie") && call.includes("with_genres=18"))).toBe(true);

    const localizedFilter = (await (
      await apiRequest(baseUrl(), "/api/movies/archive?locale=tr&sort=release_desc&period=all_time&genre=Dram")
    ).json()) as { selectedGenre: string; items: unknown[] };
    expect(localizedFilter.selectedGenre).toBe("Dram");
    expect(localizedFilter.items.length).toBeGreaterThan(0);
    const rows = await db
      .select({ id: mediaTranslations.id })
      .from(mediaTranslations)
      .where(eq(mediaTranslations.tmdbId, archiveTranslatedId));
    expect(rows).toHaveLength(0);
  });

  it("sorts local archive items by localized titles with locale collation", async () => {
    const titlePairs: Array<[string, string]> = [
      ["Çilek Hikaye", "Çilek Hikaye"],
      ["Ihlamur Hikaye", "Ihlamur Hikaye"],
      ["İncir Hikaye", "İncir Hikaye"],
      ["Elma Hikaye", "Elma Hikaye"],
    ];
    const seeded = await Promise.all(
      titlePairs.map(async ([canonical, localized]) => {
        const film = await seedFilm(canonical);
        await MediaTranslationService.saveTranslations("movie", film.tmdbId, {
          tr: { title: localized },
        });
        return film;
      }),
    );
    const seededIds = new Set(seeded.map((film) => film.tmdbId));
    const result = await getArchiveFromLocalCatalog({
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
});
