import { describe, expect, it } from "vitest";
import { toSeriesEntry } from "@/features/search/components/global-search/mappers";
import type { TmdbSearchSeries } from "@/features/tv/api";

const series = (overrides: Partial<TmdbSearchSeries> = {}): TmdbSearchSeries => ({
  id: 1399,
  name: "Game of Thrones",
  poster_path: null,
  first_air_date: "2011-04-17",
  overview: "",
  translationFallback: false,
  ...overrides,
});

describe("toSeriesEntry", () => {
  it("preserves the API translationFallback flag", () => {
    expect(toSeriesEntry(series({ translationFallback: true })).translationFallback).toBe(true);
    expect(toSeriesEntry(series()).translationFallback).toBe(false);
  });
});
