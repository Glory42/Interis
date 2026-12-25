import { describe, expect, it } from "bun:test";
import {
  episodeFallbackName,
  seasonFallbackName,
} from "../../../src/modules/tv/helpers/tv-fallback-labels.helper";
import { toNormalizedSeasonDetail } from "../../../src/modules/tv/helpers/tv-normalization.helper";

describe("localized TV fallback labels", () => {
  it("uses English by default and Turkish for the tr locale", () => {
    expect(episodeFallbackName(5)).toBe("Episode 5");
    expect(episodeFallbackName(5, "tr")).toBe("Bölüm 5");
    expect(seasonFallbackName(2)).toBe("Season 2");
    expect(seasonFallbackName(2, "tr")).toBe("Sezon 2");
  });

  it("normalizes blank season and episode names in the requested locale", () => {
    const seasonDetail = {
      id: 1,
      season_number: 2,
      name: "  ",
      overview: null,
      air_date: null,
      poster_path: null,
      episodes: [
        {
          id: 11,
          season_number: 2,
          episode_number: 5,
          name: "",
          overview: null,
          air_date: null,
          still_path: null,
          runtime: 45,
        },
      ],
    } as unknown as Parameters<typeof toNormalizedSeasonDetail>[1];

    const turkish = toNormalizedSeasonDetail(1399, seasonDetail, "tr");
    expect(turkish.season.name).toBe("Sezon 2");
    expect(turkish.episodes[0]?.name).toBe("Bölüm 5");
    expect(turkish.episodes[0]?.runtimeLabel).toBe("45 dk");

    const english = toNormalizedSeasonDetail(1399, seasonDetail, "en");
    expect(english.season.name).toBe("Season 2");
    expect(english.episodes[0]?.name).toBe("Episode 5");
    expect(english.episodes[0]?.runtimeLabel).toBe("45 min");
  });
});
