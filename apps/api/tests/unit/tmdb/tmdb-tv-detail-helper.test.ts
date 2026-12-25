import { describe, expect, it } from "bun:test";
import { mergeLocalizedSeasonNames } from "../../../src/infrastructure/tmdb/tmdb-tv-detail.helper";

const season = (name: string) => ({
  id: 1,
  name,
  season_number: 1,
  episode_count: 2,
  air_date: null,
  poster_path: null,
});

describe("mergeLocalizedSeasonNames", () => {
  it("accepts verified Turkish season names when original language is non-English", () => {
    const [merged] = mergeLocalizedSeasonNames({
      englishSeasons: [season("Season 1")],
      localizedSeasons: [season("1. Sezon")],
      originalSeasons: [season("第1シーズン")],
      originalLanguage: "ja",
      locale: "tr",
    });
    expect(merged).toMatchObject({ name: "1. Sezon", translationFallback: false });
  });

  it("falls back English when localized season name is original-language text", () => {
    const [merged] = mergeLocalizedSeasonNames({
      englishSeasons: [season("Season 1")],
      localizedSeasons: [season("第1シーズン")],
      originalSeasons: [season("第1シーズン")],
      originalLanguage: "ja",
      locale: "tr",
    });
    expect(merged).toMatchObject({ name: "Season 1", translationFallback: true });
  });

  it("falls back English with a fallback flag when original_language is missing", () => {
    const [merged] = mergeLocalizedSeasonNames({
      englishSeasons: [season("Season 1")],
      localizedSeasons: [season("第1シーズン")],
      originalSeasons: null,
      originalLanguage: "",
      locale: "tr",
    });
    expect(merged).toMatchObject({ name: "Season 1", translationFallback: true });
  });
});
