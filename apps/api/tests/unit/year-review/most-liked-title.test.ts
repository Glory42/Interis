import { describe, expect, it } from "bun:test";
import {
  localizeMostLikedTitle,
  toMostLikedReview,
} from "../../../src/modules/year-review/helpers/year-review-assemble.helper";

const row = {
  id: "review-1",
  content: "A season to remember.",
  containsSpoilers: false,
  mediaType: "tv",
  tmdbId: 1399,
  mediaTitle: "Severance",
  posterPath: null,
  seasonNumber: 2,
  episodeNumber: null,
  likeCount: 3,
};

describe("most-liked Year in Review title", () => {
  it("keeps canonical English by default and localizes generated parts for tr", () => {
    expect(toMostLikedReview(row)).toMatchObject({ mediaTitle: "Severance · Season 2" });
    expect(toMostLikedReview(row, "tr")).toMatchObject({ mediaTitle: "Severance · Sezon 2" });
    expect(toMostLikedReview({ ...row, episodeNumber: 4 }, "tr")).toMatchObject({
      mediaTitle: "Severance · S2E4",
    });
  });

  it("localizes unknown media and season fallbacks", () => {
    expect(toMostLikedReview({ ...row, mediaTitle: null }, "tr")).toMatchObject({
      mediaTitle: "Bilinmeyen dizi · Sezon 2",
    });
    expect(
      toMostLikedReview({ ...row, mediaType: "movie", mediaTitle: null, seasonNumber: null }, "tr"),
    ).toMatchObject({ mediaTitle: "Bilinmeyen film" });
  });

  it("localizes the cached canonical title without losing the season or episode suffix", () => {
    expect(localizeMostLikedTitle("Severance · Season 2", false, "tr")).toEqual({
      baseTitle: "Severance",
      suffix: " · Sezon 2",
    });
    expect(localizeMostLikedTitle("Severance · S2E4", false, "tr")).toEqual({
      baseTitle: "Severance",
      suffix: " · S2E4",
    });
    expect(localizeMostLikedTitle("Unknown series · Season 2", false, "tr")).toEqual({
      baseTitle: "Bilinmeyen dizi",
      suffix: " · Sezon 2",
    });
    expect(localizeMostLikedTitle("Unknown film", true, "tr")).toEqual({
      baseTitle: "Bilinmeyen film",
      suffix: "",
    });
    expect(localizeMostLikedTitle("Unknown series", false, "en")).toEqual({
      baseTitle: "Unknown series",
      suffix: "",
    });
  });
});
