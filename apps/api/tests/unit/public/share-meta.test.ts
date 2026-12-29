import { describe, expect, it } from "bun:test";
import {
  listShareText,
  listShareTextForLocale,
  mediaShareText,
  mediaShareTextForLocale,
  personShareText,
  personShareTextForLocale,
  profileShareText,
  profileShareTextForLocale,
  recapCardStats,
  recapCardStatsForLocale,
  recapHighlight,
  recapHighlightForLocale,
  recapShareText,
  recapShareTextForLocale,
  reviewShareText,
  reviewShareTextForLocale,
  seasonLabel,
  seasonLabelForLocale,
  seasonShareText,
  seasonShareTextForLocale,
  shareCardPath,
  shareCardPathForLocale,
  shareExcerpt,
} from "@interis/core";

const localizedRecap = (overrides: Record<string, unknown> = {}) =>
  ({
    year: 2025,
    isPartialYear: false,
    depth: "full",
    user: { displayName: "Ana" },
    totals: { films: 1, series: 2, hoursWatched: 30 },
    topDirectors: [],
    topGenres: [{ genre: "Drama" }],
    ...overrides,
  }) as Parameters<typeof recapShareTextForLocale>[0];

describe("share meta formatting", () => {
  it("collapses whitespace and leaves short text alone", () => {
    expect(shareExcerpt("  one\n\ntwo   three ")).toBe("one two three");
  });

  it("cuts long text at a word boundary with an ellipsis", () => {
    const excerpt = shareExcerpt("word ".repeat(60), 40);
    expect(excerpt.length).toBeLessThanOrEqual(40);
    expect(excerpt.endsWith("word…")).toBe(true);
  });

  it("hides a spoiler review's text", () => {
    const text = reviewShareText({ authorName: "Ana", mediaTitle: "Heat", content: "secret", containsSpoilers: true });
    expect(text).toEqual({ title: "Ana's review of Heat", description: "Contains spoilers for Heat. Read on Interis." });
  });

  it("falls back to generated descriptions for profiles and lists", () => {
    expect(profileShareText({ username: "ana", displayName: "Ana", bio: "  " }).description).toBe(
      "Ana's movie and TV journal on Interis.",
    );
    expect(listShareText({ title: "Top", ownerName: "Ana", description: null, entryCount: 1 }).description).toBe(
      "1 title curated by Ana on Interis.",
    );
  });

  it("names season 0 Specials", () => {
    expect(seasonLabel(0)).toBe("Specials");
    expect(seasonLabel(3)).toBe("Season 3");
  });

  it("builds a season title and keeps the media description fallback", () => {
    expect(seasonShareText({ title: "Show", year: 2020, overview: null }, 2)).toEqual({
      title: "Show · Season 2",
      description: "Show on Interis.",
    });
    expect(seasonShareText({ title: "Show", year: 2020, overview: "A story." }, 0).title).toBe(
      "Show · Specials",
    );
  });
});

describe("localized share meta formatting", () => {
  it("keeps the English copy identical to the existing core helpers", () => {
    const review = { authorName: "Ana", mediaTitle: "Heat", content: "A crew.", containsSpoilers: false };
    expect(reviewShareTextForLocale(review)).toEqual(reviewShareText(review));
    expect(profileShareTextForLocale({ username: "ana", displayName: "Ana", bio: null })).toEqual(
      profileShareText({ username: "ana", displayName: "Ana", bio: null }),
    );
    expect(
      listShareTextForLocale({ title: "Top", ownerName: "Ana", description: null, entryCount: 2 }),
    ).toEqual(
      listShareText({ title: "Top", ownerName: "Ana", description: null, entryCount: 2 }),
    );
    expect(mediaShareTextForLocale({ title: "Heat", year: 1995, overview: null })).toEqual(
      mediaShareText({ title: "Heat", year: 1995, overview: null }),
    );
    expect(seasonShareTextForLocale({ title: "Show", year: 2020, overview: null }, 2)).toEqual(
      seasonShareText({ title: "Show", year: 2020, overview: null }, 2),
    );
    expect(personShareTextForLocale({ name: "Greta Gerwig", role: "director" })).toEqual(
      personShareText({ name: "Greta Gerwig", role: "director" }),
    );
    const recap = localizedRecap();
    expect(recapShareTextForLocale(recap)).toEqual(recapShareText(recap));
    expect(recapCardStatsForLocale(recap)).toEqual(recapCardStats(recap));
    expect(recapHighlightForLocale(recap)).toEqual(recapHighlight(recap));
    expect(shareCardPathForLocale("review", "abc", "v1")).toBe(shareCardPath("review", "abc", "v1"));
  });

  it("localizes reviews, profiles, lists and media text in Turkish", () => {
    expect(
      reviewShareTextForLocale(
        { authorName: "Ana", mediaTitle: "Heat", content: "secret", containsSpoilers: true },
        "tr",
      ),
    ).toEqual({
      title: "Ana adlı kullanıcının Heat incelemesi",
      description: "Heat için spoiler içerir. Interis'te okuyun.",
    });
    expect(
      reviewShareTextForLocale(
        { authorName: "Ana", mediaTitle: "Heat", content: "A crew.", containsSpoilers: false },
        "tr",
      ),
    ).toEqual({
      title: "Ana adlı kullanıcının Heat incelemesi",
      description: "A crew.",
    });
    expect(
      profileShareTextForLocale({ username: "ana", displayName: "Ana", bio: "  " }, "tr"),
    ).toEqual({
      title: "Ana (@ana)",
      description: "Ana adlı kişinin Interis'teki film ve dizi günlüğü.",
    });
    expect(
      profileShareTextForLocale({ username: "ana", displayName: "Ana", bio: "My bio." }, "tr"),
    ).toEqual({ title: "Ana (@ana)", description: "My bio." });
    expect(
      listShareTextForLocale(
        { title: "Top", ownerName: "Ana", description: null, entryCount: 2 },
        "tr",
      ),
    ).toEqual({
      title: "Top · Ana listesi",
      description: "Ana tarafından Interis'te seçilen 2 başlık.",
    });
    expect(
      listShareTextForLocale(
        { title: "Top", ownerName: "Ana", description: "Winter list.", entryCount: 2 },
        "tr",
      ).description,
    ).toBe("Winter list.");
    expect(
      listShareTextForLocale(
        { title: "Top", ownerName: "Ana", description: null, entryCount: 1000 },
        "tr",
      ).description,
    ).toBe("Ana tarafından Interis'te seçilen 1.000 başlık.");
    expect(mediaShareTextForLocale({ title: "Heat", year: 1995, overview: null }, "tr")).toEqual({
      title: "Heat (1995)",
      description: "Interis'te Heat.",
    });
    expect(mediaShareTextForLocale({ title: "Heat", year: 1995, overview: "A crew." }, "tr")).toEqual({
      title: "Heat (1995)",
      description: "A crew.",
    });
  });

  it("localizes seasons, people and recaps in Turkish", () => {
    expect(seasonLabelForLocale(0, "tr")).toBe("Özel Bölümler");
    expect(seasonLabelForLocale(3, "tr")).toBe("Sezon 3");
    expect(
      seasonShareTextForLocale({ title: "Show", year: 2020, overview: null }, 2, "tr"),
    ).toEqual({
      title: "Show · Sezon 2",
      description: "Interis'te Show.",
    });
    expect(
      seasonShareTextForLocale({ title: "Show", year: 2020, overview: null }, 0, "tr").title,
    ).toBe("Show · Özel Bölümler");
    expect(personShareTextForLocale({ name: "Greta Gerwig", role: "actor" }, "tr")).toEqual({
      title: "Greta Gerwig",
      description: "Interis'te Greta Gerwig oyunculuğundaki filmler ve diziler.",
    });
    expect(personShareTextForLocale({ name: "Greta Gerwig", role: "director" }, "tr")).toEqual({
      title: "Greta Gerwig",
      description: "Interis'te Greta Gerwig yönetmenliğindeki filmler ve diziler.",
    });

    const recap = localizedRecap();
    expect(recapShareTextForLocale(recap, "tr")).toEqual({
      title: "Ana · 2025 Interis Wrap",
      description: "Interis'te 1 film, 2 dizi ve 30 saat. En çok izlenen tür: Drama.",
    });
    expect(
      recapShareTextForLocale(
        localizedRecap({
          isPartialYear: true,
          depth: "empty",
          topGenres: [],
        }),
        "tr",
      ),
    ).toEqual({
      title: "Ana · 2025 şimdiye kadar",
      description: "Interis'te Ana adlı kişinin film ve dizi yılı.",
    });
    expect(
      recapShareTextForLocale(
        localizedRecap({
          topDirectors: [{ director: "Ada Lens", count: 2 }],
          topGenres: [],
          totals: { films: 3, series: 0, hoursWatched: 0 },
        }),
        "tr",
      ),
    ).toEqual({
      title: "Ana · 2025 Interis Wrap",
      description: "Interis'te 3 film. En çok izlenen yönetmen: Ada Lens.",
    });
    expect(recapCardStatsForLocale(recap, "tr")).toEqual([
      { label: "Film", value: 1 },
      { label: "Dizi", value: 2 },
      { label: "Saat", value: 30 },
    ]);
    expect(recapHighlightForLocale(recap, "tr")).toEqual({
      label: "En çok izlenen tür",
      value: "Drama",
    });
  });

  it("adds locale=tr only to Turkish card URLs", () => {
    expect(shareCardPathForLocale("movie", 27205, undefined, "tr")).toBe(
      "/api/public/og/movie/27205.jpg?locale=tr",
    );
    expect(shareCardPathForLocale("recap", "ana b/2025", "abc", "tr")).toBe(
      "/api/public/og/recap/ana%20b/2025.jpg?v=abc&locale=tr",
    );
    expect(shareCardPathForLocale("profile", "ana", undefined, "en")).toBe(
      "/api/public/og/profile/ana.jpg",
    );
  });
});
