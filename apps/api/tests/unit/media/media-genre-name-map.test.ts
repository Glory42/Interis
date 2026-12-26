import { afterEach, describe, expect, it } from "bun:test";
import { MediaTranslationService } from "../../../src/modules/media/services/media-translation.service";

describe("MediaTranslationService localized genre name map", () => {
  const originalFetch = globalThis.fetch;
  const originalToken = process.env.TMDB_ACCESS_TOKEN;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.TMDB_ACCESS_TOKEN = originalToken;
  });

  it("returns an empty map for the default locale without fetching", async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      return new Response("not found", { status: 404 });
    }) as unknown as typeof fetch;

    expect((await MediaTranslationService.getLocalizedGenreNameMap("en")).size).toBe(0);
    expect(calls).toBe(0);
  });

  it("falls back to an empty map when the TMDB catalogs fail", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    globalThis.fetch = (async () => new Response("not found", { status: 404 })) as unknown as typeof fetch;

    expect((await MediaTranslationService.getLocalizedGenreNameMap("tr")).size).toBe(0);
  });

  it("maps English names through the localized movie and tv catalogs", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.includes("/genre/movie/list") && url.includes("tr-TR")) {
        return Response.json({ genres: [{ id: 878, name: "Bilim Kurgu" }] });
      }
      if (url.includes("/genre/movie/list")) {
        return Response.json({ genres: [{ id: 878, name: "Science Fiction" }] });
      }
      if (url.includes("/genre/tv/list") && url.includes("tr-TR")) {
        return Response.json({ genres: [{ id: 10765, name: "Bilim Kurgu & Fantastik" }] });
      }
      return Response.json({ genres: [{ id: 10765, name: "Sci-Fi & Fantasy" }] });
    }) as unknown as typeof fetch;

    const names = await MediaTranslationService.getLocalizedGenreNameMap("tr");
    expect(names.get("science fiction")).toBe("Bilim Kurgu");
    expect(names.get("sci-fi & fantasy")).toBe("Bilim Kurgu & Fantastik");
    expect(names.size).toBe(2);
  });
});
