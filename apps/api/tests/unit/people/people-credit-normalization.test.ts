import { describe, expect, it } from "bun:test";
import { PeopleCreditNormalizationService } from "../../../src/modules/people/services/people-credit-normalization.service";

const credit = (overrides: Record<string, unknown> = {}) => ({
  id: 7001,
  media_type: "movie",
  title: "English Fallback Title",
  name: "",
  original_title: "Original",
  original_name: "",
  original_language: "en",
  overview: "English overview",
  poster_path: null,
  backdrop_path: null,
  release_date: "2020-01-01",
  first_air_date: "",
  character: "Hero",
  job: "",
  department: "",
  episode_count: null,
  vote_average: 7,
  vote_count: 10,
  order: 0,
  translationFallback: true,
  ...overrides,
});

describe("PeopleCreditNormalizationService fallback propagation", () => {
  it("keeps translationFallback true when duplicate credits merge with fallback text", () => {
    const normalized = PeopleCreditNormalizationService.normalizeCombinedCredits({
      cast: [
        credit(),
        credit({
          title: "Türkçe Başlık",
          character: "Sidekick",
          translationFallback: false,
        }),
      ],
      crew: [],
    } as Parameters<typeof PeopleCreditNormalizationService.normalizeCombinedCredits>[0]);

    expect(normalized.cast).toHaveLength(1);
    expect(normalized.cast[0]).toMatchObject({
      title: "English Fallback Title",
      translationFallback: true,
    });
  });

  it("marks merged credits as fallback when either duplicate is a fallback", () => {
    const normalized = PeopleCreditNormalizationService.normalizeCombinedCredits({
      cast: [
        credit({ title: "Türkçe Başlık", translationFallback: false }),
        credit({ translationFallback: true }),
      ],
      crew: [],
    } as Parameters<typeof PeopleCreditNormalizationService.normalizeCombinedCredits>[0]);

    expect(normalized.cast[0]?.translationFallback).toBe(true);
  });
});
