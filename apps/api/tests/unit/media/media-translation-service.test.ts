import { afterEach, describe, expect, it } from "bun:test";
import { MediaTranslationService } from "../../../src/modules/media/services/media-translation.service";

describe("MediaTranslationService localized genres", () => {
  const originalFetch = globalThis.fetch;
  const originalToken = process.env.TMDB_ACCESS_TOKEN;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env.TMDB_ACCESS_TOKEN = originalToken;
  });

  it("falls back to stored English names when the TMDB genre lookup fails", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    globalThis.fetch = (async () => new Response("not found", { status: 404 })) as unknown as typeof fetch;

    const stored = [{ id: 18, name: "Drama" }];
    await expect(
      MediaTranslationService.getLocalizedGenres("movie", "tr", stored),
    ).resolves.toEqual(stored);
  });

  it("applies localized genre names for tv and leaves English/local requests untouched", async () => {
    process.env.TMDB_ACCESS_TOKEN = "test-token";
    const fetchedUrls: string[] = [];
    globalThis.fetch = (async (input: string | URL | Request) => {
      fetchedUrls.push(typeof input === "string" ? input : input.toString());
      return Response.json({
        genres: [
          { id: 18, name: "Dram" },
          { id: 35, name: "Komedi" },
        ],
      });
    }) as unknown as typeof fetch;

    const stored = [
      { id: 18, name: "Drama" },
      { id: 7, name: "Animation" },
    ];
    expect(
      await MediaTranslationService.getLocalizedGenres("tv", "tr", stored),
    ).toEqual([
      { id: 18, name: "Dram" },
      { id: 7, name: "Animation" },
    ]);
    expect(fetchedUrls[0]).toContain("/genre/tv/list?language=tr-TR");

    const beforeDefault = fetchedUrls.length;
    expect(
      await MediaTranslationService.getLocalizedGenres("movie", "en", stored),
    ).toEqual(stored);
    expect(fetchedUrls).toHaveLength(beforeDefault);
  });
});
