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
  it("keeps the cached canonical English title, season suffix and unknown fallbacks", () => {
    expect(toMostLikedReview(row)).toMatchObject({ mediaTitle: "Severance · Season 2" });
    expect(toMostLikedReview({ ...row, episodeNumber: 4 })).toMatchObject({
      mediaTitle: "Severance · S2E4",
    });
    expect(toMostLikedReview({ ...row, mediaTitle: null })).toMatchObject({
      mediaTitle: "Unknown series · Season 2",
    });
    expect(
      toMostLikedReview({ ...row, mediaType: "movie", mediaTitle: null, seasonNumber: null }),
    ).toMatchObject({ mediaTitle: "Unknown film" });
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
