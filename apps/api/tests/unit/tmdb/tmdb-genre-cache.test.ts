import { describe, expect, it } from "bun:test";
import { createLocaleGenreLoader } from "../../../src/infrastructure/tmdb/tmdb-genre-cache.helper";

const englishGenres = [
  { id: 28, name: "Action" },
  { id: 18, name: "Drama" },
];
const turkishGenres = [
  { id: 28, name: "Aksiyon" },
  { id: 18, name: "Dram" },
];

describe("createLocaleGenreLoader", () => {
  it("caches the genre catalog per locale and hits cache on repeat calls", async () => {
    const requestedLanguages: string[] = [];
    const loadGenres = createLocaleGenreLoader({
      ttlMs: 60_000,
      fetchGenres: async (language) => {
        requestedLanguages.push(language);
        return language === "tr-TR" ? turkishGenres : englishGenres;
      },
    });

    expect(await loadGenres("en")).toEqual(englishGenres);
    expect(await loadGenres("tr")).toEqual(turkishGenres);
    expect(await loadGenres("tr")).toEqual(turkishGenres);
    expect(requestedLanguages).toEqual(["en-US", "tr-TR"]);
  });

  it("falls back to the English catalog when the Turkish catalog request fails", async () => {
    const requestedLanguages: string[] = [];
    const loadGenres = createLocaleGenreLoader({
      ttlMs: 60_000,
      fetchGenres: async (language) => {
        requestedLanguages.push(language);
        if (language === "tr-TR") {
          throw new Error("TMDB down");
        }
        return englishGenres;
      },
    });

    expect(await loadGenres("en")).toEqual(englishGenres);
    expect(await loadGenres("tr")).toEqual(englishGenres);
    expect(requestedLanguages).toEqual(["en-US", "tr-TR"]);
  });

  it("fetches English as fallback when tr fails before English was cached", async () => {
    const requestedLanguages: string[] = [];
    const loadGenres = createLocaleGenreLoader({
      ttlMs: 60_000,
      fetchGenres: async (language) => {
        requestedLanguages.push(language);
        if (language === "tr-TR") {
          throw new Error("TMDB down");
        }
        return englishGenres;
      },
    });

    expect(await loadGenres("tr")).toEqual(englishGenres);
    expect(requestedLanguages).toEqual(["tr-TR", "en-US"]);
    expect(await loadGenres("en")).toEqual(englishGenres);
    expect(requestedLanguages).toEqual(["tr-TR", "en-US"]);
  });
});
