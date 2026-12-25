import { describe, expect, it } from "bun:test";
import {
  applyLocalizedGenreNames,
  applyMediaTranslation,
  buildMediaTranslationRows,
  hasTranslationFields,
  mediaTranslationKey,
} from "../../../src/modules/media/helpers/media-translation.helper";

describe("applyMediaTranslation", () => {
  const base = {
    title: "English title",
    overview: "English overview",
    tagline: "English tagline",
  };

  it("returns the English row untouched for the default locale", () => {
    expect(
      applyMediaTranslation(base, { title: "Türkçe", overview: "Türkçe özet" }, "en"),
    ).toEqual({
      title: "English title",
      overview: "English overview",
      tagline: "English tagline",
      translationFallback: false,
    });
  });

  it("applies a complete Turkish overlay without fallback", () => {
    expect(
      applyMediaTranslation(
        base,
        {
          title: "  Türkçe başlık ",
          overview: " Türkçe özet ",
          tagline: " Türkçe slogan ",
        },
        "tr",
      ),
    ).toEqual({
      title: "Türkçe başlık",
      overview: "Türkçe özet",
      tagline: "Türkçe slogan",
      translationFallback: false,
    });
  });

  it("keeps English for missing fields and flags the fallback", () => {
    expect(applyMediaTranslation(base, null, "tr")).toEqual({
      title: "English title",
      overview: "English overview",
      tagline: "English tagline",
      translationFallback: true,
    });
    expect(
      applyMediaTranslation(
        { title: "English title", overview: null, tagline: null },
        { title: "Türkçe başlık", overview: "", tagline: "   " },
        "tr",
      ),
    ).toEqual({
      title: "Türkçe başlık",
      overview: null,
      tagline: null,
      translationFallback: false,
    });
    expect(
      applyMediaTranslation(
        base,
        { title: "Türkçe başlık", overview: "   ", tagline: "Türkçe slogan" },
        "tr",
      ),
    ).toEqual({
      title: "Türkçe başlık",
      overview: "English overview",
      tagline: "Türkçe slogan",
      translationFallback: true,
    });
  });
});

describe("translation helpers", () => {
  it("builds stable keys and detects meaningful fields", () => {
    expect(mediaTranslationKey("movie", 550, "tr")).toBe("movie:550:tr");
    expect(hasTranslationFields({ title: "  " })).toBe(false);
    expect(hasTranslationFields({ overview: "özet" })).toBe(true);
  });

  it("builds overlay rows for non-default locales with non-empty fields", () => {
    expect(
      buildMediaTranslationRows("movie", 550, {
        en: { title: "Ignored" },
        tr: { title: "  Türkçe  ", overview: "   ", tagline: " Slogan " },
      }),
    ).toEqual([
      {
        mediaType: "movie",
        tmdbId: 550,
        locale: "tr",
        title: "Türkçe",
        overview: null,
        tagline: "Slogan",
      },
    ]);
    expect(buildMediaTranslationRows("tv", 1399, { tr: { title: " " } })).toEqual([]);
  });

  it("maps localized genre names by id and keeps stored English names otherwise", () => {
    const stored = [
      { id: 18, name: "Drama" },
      { id: 999, name: "Custom Genre" },
      { id: null, name: "Unknown" },
    ];
    expect(applyLocalizedGenreNames(stored, [{ id: 18, name: "Dram" }])).toEqual([
      { id: 18, name: "Dram" },
      { id: 999, name: "Custom Genre" },
      { id: null, name: "Unknown" },
    ]);
  });
});
