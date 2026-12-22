import { describe, expect, it } from "bun:test";
import { UsersTopPicksRepository } from "../../../src/modules/users/repositories/users-top-picks.repository";
import type { UpdateTopPicksInput } from "../../../src/modules/users/dto/users.dto";

describe("UsersTopPicksRepository.normalizeTopPickCategories", () => {
  it("sorts items by slot, caps each category at four, and trims titles", () => {
    const input: UpdateTopPicksInput = [
      {
        categoryId: 1,
        items: [
          {
            slot: 4,
            mediaType: "movie",
            mediaSource: "tmdb",
            mediaSourceId: "4",
            title: "  Four  ",
            posterPath: null,
            releaseYear: 2004,
          },
          { slot: 1, mediaType: "movie", mediaSource: "tmdb", mediaSourceId: "1", title: "   " },
          { slot: 5, mediaType: "movie", mediaSource: "tmdb", mediaSourceId: "5" },
          { slot: 2, mediaType: "movie", mediaSource: "tmdb", mediaSourceId: "2", title: "Two" },
          { slot: 3, mediaType: "movie", mediaSource: "tmdb", mediaSourceId: "3", title: "Three" },
        ],
      },
      {
        categoryId: 2,
        items: [
          {
            slot: 1,
            mediaType: "tv",
            mediaSource: "tmdb",
            mediaSourceId: "10",
            title: "Show",
            posterPath: "/poster.jpg",
            releaseYear: 2020,
          },
        ],
      },
    ];

    const normalized = UsersTopPicksRepository.normalizeTopPickCategories(input);

    expect(normalized).toHaveLength(2);
    expect(normalized[0]?.categoryId).toBe(1);
    expect(normalized[0]?.items.map((item) => item.slot)).toEqual([1, 2, 3, 4]);
    expect(normalized[0]?.items[0]).toEqual({
      slot: 1,
      mediaType: "movie",
      mediaSource: "tmdb",
      mediaSourceId: "1",
      title: null,
      posterPath: null,
      releaseYear: null,
    });
    expect(normalized[0]?.items[3]?.title).toBe("Four");
    expect(normalized[1]?.items).toEqual([
      {
        slot: 1,
        mediaType: "tv",
        mediaSource: "tmdb",
        mediaSourceId: "10",
        title: "Show",
        posterPath: "/poster.jpg",
        releaseYear: 2020,
      },
    ]);
  });

  it("returns an empty list for no categories", () => {
    expect(UsersTopPicksRepository.normalizeTopPickCategories([])).toEqual([]);
  });
});
