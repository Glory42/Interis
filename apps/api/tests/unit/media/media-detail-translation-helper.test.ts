import { describe, expect, it } from "bun:test";
import {
  anonymousDetailCacheKey,
  resolveLocalizedDetailText,
} from "../../../src/modules/media/helpers/media-detail-translation.helper";

const english = {
  title: "Spirited Away",
  overview: "English overview",
  tagline: "English tagline",
};

describe("resolveLocalizedDetailText", () => {
  it("returns English unchanged for the default locale without fallback", () => {
    expect(
      resolveLocalizedDetailText({
        locale: "en",
        english,
        localized: { title: "Ruhların Kaçışı", overview: "Türkçe özet" },
        originalTitle: "千と千尋の神隠し",
        originalLanguage: "ja",
      }),
    ).toEqual({ ...english, translationFallback: false });
  });

  it("uses real Turkish translations with no fallback flag", () => {
    expect(
      resolveLocalizedDetailText({
        locale: "tr",
        english,
        localized: {
          title: "Ruhların Kaçışı",
          overview: "Türkçe özet",
          tagline: "Türkçe slogan",
        },
        originalTitle: "千と千尋の神隠し",
        originalOverview: "千尋の物語",
        originalTagline: "千尋",
        originalLanguage: "ja",
      }),
    ).toEqual({
      title: "Ruhların Kaçışı",
      overview: "Türkçe özet",
      tagline: "Türkçe slogan",
      translationFallback: false,
    });
  });

  it("falls back per field to English with translationFallback true", () => {
    expect(
      resolveLocalizedDetailText({
        locale: "tr",
        english,
        localized: { title: "Ruhların Kaçışı", overview: null, tagline: null },
        originalTitle: "Spirited Away",
        originalLanguage: "en",
      }),
    ).toEqual({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      tagline: "English tagline",
      translationFallback: true,
    });

    expect(
      resolveLocalizedDetailText({
        locale: "tr",
        english,
        localized: null,
        originalTitle: "Spirited Away",
        originalLanguage: "en",
      }).translationFallback,
    ).toBe(true);
  });

  it("rejects original-language text returned in the Turkish slot", () => {
    expect(
      resolveLocalizedDetailText({
        locale: "tr",
        english: { ...english, title: "Spirited Away" },
        localized: {
          title: "千と千尋の神隠し",
          overview: "千尋の物語",
        },
        originalTitle: "千と千尋の神隠し",
        originalLanguage: "ja",
      }),
    ).toEqual({
      title: "Spirited Away",
      overview: "English overview",
      tagline: "English tagline",
      translationFallback: true,
    });
  });

  it("falls back overview/tagline when original verification data is unavailable", () => {
    expect(
      resolveLocalizedDetailText({
        locale: "tr",
        english,
        localized: {
          title: "Ruhların Kaçışı",
          overview: "千尋の物語",
          tagline: "千尋",
        },
        originalTitle: "千と千尋の神隠し",
        originalLanguage: "ja",
      }),
    ).toEqual({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      tagline: "English tagline",
      translationFallback: true,
    });
  });

  it("rejects an original-language overview even when the title is translated", () => {
    expect(
      resolveLocalizedDetailText({
        locale: "tr",
        english: { ...english, title: "Spirited Away" },
        localized: { title: "Ruhların Kaçışı", overview: "千尋の物語" },
        originalTitle: "千と千尋の神隠し",
        originalOverview: "千尋の物語",
        originalLanguage: "ja",
      }),
    ).toEqual({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      tagline: "English tagline",
      translationFallback: true,
    });
  });

  it("accepts Turkish-original titles that match the original title", () => {
    expect(
      resolveLocalizedDetailText({
        locale: "tr",
        english: { title: "Turkish Original", overview: "English overview", tagline: null },
        localized: { title: "Türk Filmi", overview: "Türkçe özet" },
        originalTitle: "Türk Filmi",
        originalLanguage: "tr",
      }),
    ).toEqual({
      title: "Türk Filmi",
      overview: "Türkçe özet",
      tagline: null,
      translationFallback: false,
    });
  });
});

describe("anonymousDetailCacheKey", () => {
  it("separates tr and en entries while keeping same-locale keys stable", () => {
    const base = {
      tmdbId: 42,
      reviewsSort: "popular",
      reviewsPage: 1,
      reviewsLimit: 10,
    };
    expect(anonymousDetailCacheKey({ ...base, locale: "tr" })).not.toBe(
      anonymousDetailCacheKey({ ...base, locale: "en" }),
    );
    expect(anonymousDetailCacheKey({ ...base, locale: "tr" })).toBe(
      anonymousDetailCacheKey({ ...base, locale: "tr" }),
    );
    expect(anonymousDetailCacheKey(base)).toBe(
      anonymousDetailCacheKey({ ...base, locale: "en" }),
    );
  });
});
