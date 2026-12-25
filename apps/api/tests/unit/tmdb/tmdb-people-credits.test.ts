import { afterEach, describe, expect, it } from "bun:test";
import { getPersonCombinedCredits } from "../../../src/infrastructure/tmdb/people";

type CreditFixture = {
  id: number;
  media_type: "movie" | "tv";
  title: string;
  name: string;
  original_title: string;
  original_name: string;
  original_language: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  character: string;
  order: number;
};

const credit = (overrides: Partial<CreditFixture>): CreditFixture => ({
  id: 1,
  media_type: "movie",
  title: "",
  name: "",
  original_title: "",
  original_name: "",
  original_language: "en",
  overview: "",
  poster_path: null,
  backdrop_path: null,
  character: "",
  order: 0,
  ...overrides,
});

describe("getPersonCombinedCredits locale merge", () => {
  const originalFetch = globalThis.fetch;
  const originalToken = process.env.TMDB_ACCESS_TOKEN;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.TMDB_ACCESS_TOKEN = originalToken;
  });

  it("pairs credits by identity and rejects original-language overviews as Turkish", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    const personId = 882101;
    const requestedUrls: string[] = [];

    const englishCast = [
      credit({
        id: 1,
        title: "English One",
        original_title: "Original One",
        original_language: "en",
        overview: "English overview one",
      }),
      credit({
        id: 2,
        title: "English Two",
        original_title: "千と千尋の神隠し",
        original_language: "ja",
        overview: "English overview two",
      }),
    ];
    const turkishCast = [
      // Deliberately reversed order relative to English to prove identity pairing.
      credit({
        id: 2,
        title: "Ruhların Kaçışı",
        original_title: "千と千尋の神隠し",
        original_language: "ja",
        overview: "千尋の物語",
      }),
      credit({
        id: 3,
        title: "Sadece Türkçe Listede",
        original_title: "Only In Turkish List",
        original_language: "ja",
        overview: "Only in Turkish list overview",
      }),
      credit({
        id: 1,
        title: "Türkçe Bir",
        original_title: "Original One",
        original_language: "en",
        overview: "Türkçe Bir Özet",
      }),
    ];
    const japaneseCast = [
      credit({
        id: 2,
        title: "千と千尋の神隠し",
        original_title: "千と千尋の神隠し",
        original_language: "ja",
        overview: "千尋の物語",
      }),
      credit({
        id: 1,
        title: "English One",
        original_title: "Original One",
        original_language: "en",
        overview: "English overview one",
      }),
    ];

    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input.toString();
      requestedUrls.push(url);
      const parsed = new URL(url);
      if (parsed.pathname === `/3/person/${personId}/combined_credits`) {
        const language = parsed.searchParams.get("language");
        if (language === "tr-TR") {
          return Response.json({ cast: turkishCast, crew: [] });
        }
        if (language === "ja") {
          return Response.json({ cast: japaneseCast, crew: [] });
        }
        return Response.json({ cast: englishCast, crew: [] });
      }
      return new Response("not found", { status: 404 });
    }) as unknown as typeof fetch;

    const result = await getPersonCombinedCredits(personId, "tr");
    const byId = new Map(result.cast.map((entry) => [entry.id, entry]));

    expect(byId.get(2)).toMatchObject({
      title: "Ruhların Kaçışı",
      overview: "English overview two",
      translationFallback: true,
    });
    expect(byId.get(2)?.overview).not.toContain("千尋");
    expect(byId.get(1)).toMatchObject({
      title: "Türkçe Bir",
      overview: "Türkçe Bir Özet",
      translationFallback: false,
    });
    expect(byId.has(3)).toBe(false);
    expect(
      requestedUrls.some(
        (url) => url.includes(`/person/${personId}/combined_credits`) && url.includes("language=ja"),
      ),
    ).toBe(true);

    const requestCount = requestedUrls.length;
    await getPersonCombinedCredits(personId, "tr");
    expect(requestedUrls).toHaveLength(requestCount);
  });
});
