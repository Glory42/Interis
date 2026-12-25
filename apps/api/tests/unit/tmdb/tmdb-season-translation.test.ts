import { afterEach, describe, expect, it } from "bun:test";
import { mergeLocalizedSeasonDetail } from "../../../src/infrastructure/tmdb/tmdb-season-translation.helper";
import { getSeriesSeasonDetails } from "../../../src/infrastructure/tmdb/tv";

type EpisodeFixture = {
  id: number;
  episode_number: number;
  season_number?: number;
  name: string;
  overview: string;
  still_path?: string | null;
};

type SeasonFixture = {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  poster_path?: string | null;
  episodes: EpisodeFixture[];
};

const seasonFixture = (overrides: Partial<SeasonFixture> = {}): SeasonFixture => ({
  id: 10,
  season_number: 1,
  name: "Season 1",
  overview: "English season overview",
  poster_path: null,
  episodes: [
    {
      id: 101,
      episode_number: 1,
      name: "Pilot",
      overview: "English episode overview",
      still_path: null,
    },
  ],
  ...overrides,
});

describe("mergeLocalizedSeasonDetail", () => {
  it("accepts distinct Turkish season and episode text", () => {
    const localized = seasonFixture({
      name: "1. Sezon",
      overview: "Türkçe sezon özeti",
      episodes: [
        { id: 101, episode_number: 1, name: "Pilot Bölüm", overview: "Türkçe bölüm özeti" },
      ],
    });

    const merged = mergeLocalizedSeasonDetail({
      localized,
      english: seasonFixture(),
      original: null,
      originalLanguage: "en",
      locale: "tr",
    });

    expect(merged.name).toBe("1. Sezon");
    expect(merged.overview).toBe("Türkçe sezon özeti");
    expect(merged.translationFallback).toBe(false);
    expect(merged.episodes[0]).toMatchObject({
      name: "Pilot Bölüm",
      overview: "Türkçe bölüm özeti",
      translationFallback: false,
    });
  });

  it("falls back to English per field when Turkish is missing or equal to English", () => {
    const localized = seasonFixture({
      name: "Season 1",
      overview: "",
      episodes: [{ id: 101, episode_number: 1, name: "Pilot", overview: "" }],
    });

    const merged = mergeLocalizedSeasonDetail({
      localized,
      english: seasonFixture(),
      originalLanguage: "en",
      locale: "tr",
    });

    expect(merged.name).toBe("Season 1");
    expect(merged.overview).toBe("English season overview");
    expect(merged.translationFallback).toBe(true);
    expect(merged.episodes[0]).toMatchObject({
      name: "Pilot",
      overview: "English episode overview",
      translationFallback: true,
    });
  });

  it("never returns original-language text as Turkish", () => {
    const english = seasonFixture({
      name: "Spirited Away",
      overview: "English overview",
      episodes: [
        { id: 101, episode_number: 1, name: "Episode One", overview: "English episode" },
      ],
    });
    const japanese = seasonFixture({
      name: "千と千尋の神隠し",
      overview: "千尋の物語",
      episodes: [
        { id: 101, episode_number: 1, name: "第一話", overview: "千尋の冒険" },
      ],
    });

    const merged = mergeLocalizedSeasonDetail({
      localized: japanese,
      english,
      original: japanese,
      originalLanguage: "ja",
      locale: "tr",
    });

    expect(merged.name).toBe("Spirited Away");
    expect(merged.overview).toBe("English overview");
    expect(merged.translationFallback).toBe(true);
    expect(merged.episodes[0]).toMatchObject({
      name: "Episode One",
      overview: "English episode",
      translationFallback: true,
    });
  });

  it("keeps a genuinely translated field while flagging a missing sibling field", () => {
    const localized = seasonFixture({
      name: "1. Sezon",
      overview: "English season overview",
      episodes: [
        { id: 101, episode_number: 1, name: "Pilot Bölüm", overview: "English episode overview" },
      ],
    });

    const merged = mergeLocalizedSeasonDetail({
      localized,
      english: seasonFixture(),
      originalLanguage: "en",
      locale: "tr",
    });

    expect(merged.name).toBe("1. Sezon");
    expect(merged.overview).toBe("English season overview");
    expect(merged.translationFallback).toBe(true);
    expect(merged.episodes[0]).toMatchObject({
      name: "Pilot Bölüm",
      overview: "English episode overview",
      translationFallback: true,
    });
  });

  it("falls back to English when a required original-language verification response is missing", () => {
    const english = seasonFixture();
    const localized = seasonFixture({
      name: "千と千尋の神隠し",
      overview: "千尋の物語",
      episodes: [
        { id: 101, episode_number: 1, name: "第一話", overview: "千尋の冒険" },
      ],
    });

    const merged = mergeLocalizedSeasonDetail({
      localized,
      english,
      original: null,
      originalLanguage: "ja",
      locale: "tr",
    });

    expect(merged.name).toBe("Season 1");
    expect(merged.overview).toBe("English season overview");
    expect(merged.translationFallback).toBe(true);
    expect(merged.episodes[0]).toMatchObject({
      name: "Pilot",
      overview: "English episode overview",
      translationFallback: true,
    });
  });

  it("falls back when a required original-language episode or field is missing", () => {
    const english = seasonFixture();
    const localized = seasonFixture({
      name: "千と千尋の神隠し",
      overview: "千尋の物語",
      episodes: [
        { id: 101, episode_number: 1, name: "第一話", overview: "千尋の冒険" },
      ],
    });
    const partialOriginal = seasonFixture({
      name: "千と千尋の神隠し",
      overview: "",
      episodes: [],
    });

    const merged = mergeLocalizedSeasonDetail({
      localized,
      english,
      original: partialOriginal,
      originalLanguage: "ja",
      locale: "tr",
    });

    expect(merged.name).toBe("Season 1");
    expect(merged.overview).toBe("English season overview");
    expect(merged.translationFallback).toBe(true);
    expect(merged.episodes[0]).toMatchObject({
      name: "Pilot",
      overview: "English episode overview",
      translationFallback: true,
    });
  });

  it("accepts Turkish original text as Turkish", () => {
    const turkish = seasonFixture({ name: "Birinci Sezon", overview: "Türkçe özet" });
    const merged = mergeLocalizedSeasonDetail({
      localized: turkish,
      english: seasonFixture({ name: "Season One", overview: "English overview" }),
      original: turkish,
      originalLanguage: "tr",
      locale: "tr",
    });
    expect(merged.name).toBe("Birinci Sezon");
    expect(merged.translationFallback).toBe(false);
  });
});

describe("getSeriesSeasonDetails locale lookup", () => {
  const originalFetch = globalThis.fetch;
  const originalToken = process.env.TMDB_ACCESS_TOKEN;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.TMDB_ACCESS_TOKEN = originalToken;
  });

  it("fetches tr, en and original-language seasons, verifies fallback and caches per locale", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    const seriesId = 881001;
    const fetchedUrls: string[] = [];

    const seriesDetail = {
      id: seriesId,
      name: "Spirited Away Series",
      poster_path: null,
      backdrop_path: null,
      number_of_seasons: null,
      number_of_episodes: null,
      original_language: "ja",
      seasons: [],
    };

    const englishSeason = {
      id: 10,
      season_number: 1,
      name: "Season 1",
      overview: "English season overview",
      poster_path: null,
      episodes: [
        {
          id: 101,
          episode_number: 1,
          season_number: 1,
          name: "Pilot",
          overview: "English episode overview",
          still_path: null,
        },
      ],
    };
    const japaneseSeason = {
      ...englishSeason,
      name: "第1シーズン",
      overview: "日本語の概要",
      episodes: [
        {
          ...englishSeason.episodes[0],
          name: "パイロット",
          overview: "日本語のエピソード概要",
        },
      ],
    };

    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input.toString();
      fetchedUrls.push(url);
      const parsed = new URL(url);
      if (parsed.pathname === `/3/tv/${seriesId}`) {
        return Response.json(seriesDetail);
      }
      if (parsed.pathname === `/3/tv/${seriesId}/season/1`) {
        const language = parsed.searchParams.get("language");
        if (language === "tr-TR") {
          // Missing Turkish translation: TMDB returns the original-language row.
          return Response.json(japaneseSeason);
        }
        if (language === "ja") {
          return Response.json(japaneseSeason);
        }
        return Response.json(englishSeason);
      }
      return new Response("not found", { status: 404 });
    }) as unknown as typeof fetch;

    const result = await getSeriesSeasonDetails(seriesId, 1, "tr");

    expect(result.name).toBe("Season 1");
    expect(result.overview).toBe("English season overview");
    expect(result.translationFallback).toBe(true);
    expect(result.episodes[0]).toMatchObject({
      name: "Pilot",
      overview: "English episode overview",
      translationFallback: true,
    });
    expect(fetchedUrls.some((url) => url.includes("season/1?language=tr-TR"))).toBe(true);
    expect(fetchedUrls.some((url) => url.includes("season/1?language=en-US"))).toBe(true);
    expect(fetchedUrls.some((url) => url.includes("season/1?language=ja"))).toBe(true);
    expect(fetchedUrls.filter((url) => url.includes(`/tv/${seriesId}?`))[0]).toContain(
      "language=en-US&append_to_response=translations",
    );

    const requestsAfterFirstTr = fetchedUrls.length;
    const cached = await getSeriesSeasonDetails(seriesId, 1, "tr");
    expect(cached).toEqual(result);
    expect(fetchedUrls).toHaveLength(requestsAfterFirstTr);

    const english = await getSeriesSeasonDetails(seriesId, 1, "en");
    expect(english.name).toBe("Season 1");
    expect(english.translationFallback).toBe(false);
    expect(fetchedUrls).toHaveLength(requestsAfterFirstTr + 1);
    expect(fetchedUrls.at(-1)).toContain("language=en-US");
  });
});
