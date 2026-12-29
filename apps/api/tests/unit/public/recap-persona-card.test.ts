import { describe, expect, it } from "bun:test";
import type { InterisWrap } from "@interis/contracts";
import { localizedRecapPersona } from "../../../src/modules/public/helpers/recap-persona-card.helper";

const recap = (overrides: Partial<InterisWrap> = {}): InterisWrap =>
  ({
    year: 2025,
    isPartialYear: false,
    depth: "full",
    totals: {
      films: 10,
      series: 2,
      filmLogs: 10,
      seriesLogs: 2,
      rewatchLogs: 3,
      filmMinutes: 1200,
      episodes: 20,
      episodeMinutes: 600,
      logs: 12,
      hoursWatched: 30,
      filmHours: 20,
      seriesHours: 10,
    },
    viewingAge: 1974,
    pre1980Share: 0.43,
    longestStreak: { days: 5, start: "2025-01-01", end: "2025-01-05" },
    distinctGenres: 4,
    distinctDirectors: 8,
    reviews: { count: 2, mostLiked: null },
    listsCreated: 1,
    ratings: { average: 8, communityAverage: 7, ratedLogs: 10 },
    topGenres: [{ genre: "Drama", count: 5 }],
    topDirectors: [],
    persona: {
      id: "time-traveller",
      name: "The Time Traveller",
      tagline: "You spent the year in the past. It looked better there.",
      description: "English description",
      traits: ["1970s", "Drama", "Rewatcher", "7.5 avg"],
      score: 0.9,
    },
    ...overrides,
  }) as InterisWrap;

describe("localizedRecapPersona", () => {
  it("returns the API persona unchanged for English", () => {
    const source = recap();
    expect(localizedRecapPersona(source, "en")).toBe(source.persona);
  });

  it("localizes Turkish persona copy and traits for the story card", () => {
    const persona = localizedRecapPersona(recap(), "tr");
    expect(persona).toMatchObject({
      id: "time-traveller",
      name: "Zaman Yolcusu",
      tagline: "Yılı geçmişte geçirdin. Orada daha güzeldi.",
      traits: ["1970'ler", "Drama", "Tekrar İzleyen", "7,5 ort."],
    });
    expect(persona?.description).toContain("1974");
    expect(persona?.description).toContain("%43");
  });

  it("localizes other persona descriptions with Turkish numbers", () => {
    const marathoner = localizedRecapPersona(
      recap({
        persona: {
          id: "marathoner",
          name: "The Marathoner",
          tagline: "Sleep is a post-credits scene.",
          description: "English",
          traits: [],
          score: 0.8,
        },
      }),
      "tr",
    );
    expect(marathoner?.description).toContain("30 saat");
    expect(marathoner?.description).toContain("5 günlük seri");

    const critic = localizedRecapPersona(
      recap({
        ratings: { average: 5.8, communityAverage: 7.2, ratedLogs: 10 },
        persona: {
          id: "critic",
          name: "The Critic",
          tagline: "You have notes.",
          description: "English",
          traits: [],
          score: 0.7,
        },
      }),
      "tr",
    );
    expect(critic?.description).toContain("1,4");
    expect(critic?.name).toBe("Eleştirmen");
  });

  it("returns null when the year has no persona", () => {
    expect(localizedRecapPersona(recap({ persona: null }), "tr")).toBeNull();
  });
});
