import { describe, expect, it } from "vitest";
import {
  listShareText,
  mediaShareText,
  personShareText,
  profileShareText,
  recapShareText,
  reviewShareText,
  seasonShareText,
} from "@interis/core";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import {
  localizedListShareText,
  localizedMediaShareText,
  localizedPersonShareText,
  localizedProfileShareText,
  localizedRecapShareText,
  localizedReviewShareText,
  localizedSeasonShareText,
} from "@/lib/localized-share-meta";

describe("localized route head share text", () => {
  it("keeps the English share text identical to the core helpers", () => {
    setActiveLocale("en", { persist: false });
    expect(
      localizedMediaShareText({ title: "Heat", year: 1995, overview: null }),
    ).toEqual(mediaShareText({ title: "Heat", year: 1995, overview: null }));
    expect(
      localizedMediaShareText({
        title: "Heat",
        year: 1995,
        overview: "A crew of thieves.",
      }),
    ).toEqual(
      mediaShareText({
        title: "Heat",
        year: 1995,
        overview: "A crew of thieves.",
      }),
    );
    expect(
      localizedSeasonShareText(
        { title: "Severance", year: 2022, overview: null },
        2,
      ),
    ).toEqual(
      seasonShareText({ title: "Severance", year: 2022, overview: null }, 2),
    );
    expect(localizedSeasonShareText({ title: "Severance", year: 2022, overview: null }, 0)).toEqual(
      seasonShareText({ title: "Severance", year: 2022, overview: null }, 0),
    );
    expect(localizedPersonShareText({ name: "Greta Gerwig", role: "director" })).toEqual(
      personShareText({ name: "Greta Gerwig", role: "director" }),
    );
    expect(localizedPersonShareText({ name: "Greta Gerwig", role: "actor" })).toEqual(
      personShareText({ name: "Greta Gerwig", role: "actor" }),
    );
    expect(
      localizedReviewShareText({
        authorName: "Ana",
        mediaTitle: "Heat",
        content: "secret",
        containsSpoilers: true,
      }),
    ).toEqual(
      reviewShareText({
        authorName: "Ana",
        mediaTitle: "Heat",
        content: "secret",
        containsSpoilers: true,
      }),
    );
    expect(
      localizedReviewShareText({
        authorName: "Ana",
        mediaTitle: "Heat",
        content: "A crew of thieves.",
        containsSpoilers: false,
      }),
    ).toEqual(
      reviewShareText({
        authorName: "Ana",
        mediaTitle: "Heat",
        content: "A crew of thieves.",
        containsSpoilers: false,
      }),
    );
    expect(localizedProfileShareText({ username: "ana", displayName: "Ana", bio: "  " })).toEqual(
      profileShareText({ username: "ana", displayName: "Ana", bio: "  " }),
    );
    expect(
      localizedProfileShareText({ username: "ana", displayName: "Ana", bio: "Film diary." }),
    ).toEqual(
      profileShareText({ username: "ana", displayName: "Ana", bio: "Film diary." }),
    );
    expect(
      localizedListShareText({
        title: "Top",
        ownerName: "Ana",
        description: null,
        entryCount: 1,
      }),
    ).toEqual(
      listShareText({
        title: "Top",
        ownerName: "Ana",
        description: null,
        entryCount: 1,
      }),
    );
    expect(
      localizedListShareText({
        title: "Top",
        ownerName: "Ana",
        description: "Winter rewatch.",
        entryCount: 2,
      }),
    ).toEqual(
      listShareText({
        title: "Top",
        ownerName: "Ana",
        description: "Winter rewatch.",
        entryCount: 2,
      }),
    );

    const recap = {
      year: 2025,
      isPartialYear: false,
      depth: "full" as const,
      user: { displayName: "Ana" },
      totals: { films: 1, series: 2, hoursWatched: 30 },
      topDirectors: [],
      topGenres: [{ genre: "Drama" }],
    };
    expect(localizedRecapShareText(recap)).toEqual(recapShareText(recap));
    expect(
      localizedRecapShareText({
        ...recap,
        isPartialYear: true,
        depth: "empty",
      }),
    ).toEqual(
      recapShareText({
        ...recap,
        isPartialYear: true,
        depth: "empty",
      }),
    );
    const directorRecap = {
      ...recap,
      topDirectors: [{ director: "David Fincher" }],
    };
    expect(localizedRecapShareText(directorRecap)).toEqual(
      recapShareText(directorRecap),
    );
  });

  it("localizes route head share text and season labels in Turkish", () => {
    setActiveLocale("tr", { persist: false });
    expect(
      localizedMediaShareText({ title: "Heat", year: 1995, overview: null }),
    ).toEqual({
      title: "Heat (1995)",
      description: "Interis'te Heat.",
    });
    expect(
      localizedSeasonShareText(
        { title: "Severance", year: 2022, overview: null },
        0,
      ).title,
    ).toBe("Severance · Özel Bölümler");
    expect(
      localizedSeasonShareText(
        { title: "Severance", year: 2022, overview: null },
        2,
      ).title,
    ).toBe("Severance · Sezon 2");
    expect(
      localizedPersonShareText({ name: "Greta Gerwig", role: "director" }),
    ).toEqual({
      title: "Greta Gerwig",
      description:
        "Interis'te Greta Gerwig yönetmenliğindeki filmler ve diziler.",
    });
    expect(
      localizedRecapShareText({
        year: 2025,
        isPartialYear: false,
        depth: "full",
        user: { displayName: "Ana" },
        totals: { films: 1, series: 2, hoursWatched: 30 },
        topDirectors: [],
        topGenres: [{ genre: "Drama" }],
      }),
    ).toEqual({
      title: "Ana · 2025 Interis Wrap",
      description:
        "Interis'te 1 film, 2 dizi ve 30 saat. En çok izlenen tür: Drama.",
    });
    expect(
      localizedRecapShareText({
        year: 2025,
        isPartialYear: true,
        depth: "empty",
        user: { displayName: "Ana" },
        totals: { films: 0, series: 0, hoursWatched: 0 },
        topDirectors: [],
        topGenres: [],
      }),
    ).toEqual({
      title: "Ana · 2025 şimdiye kadar",
      description: "Interis'te Ana adlı kişinin film ve dizi yılı.",
    });
  });
});
