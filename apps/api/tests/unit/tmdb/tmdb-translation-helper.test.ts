import { describe, expect, it } from "bun:test";
import {
  extractSupportedTranslations,
  resolveLocalizedField,
} from "../../../src/infrastructure/tmdb/tmdb-translation.helper";
import {
  getOriginalLanguageVerificationCode,
  toLocaleFromTmdbTranslation,
  toTmdbLanguage,
} from "../../../src/infrastructure/tmdb/tmdb-locale.helper";

describe("TMDB locale mapping", () => {
  it("maps app locales to TMDB language tags", () => {
    expect(toTmdbLanguage("en")).toBe("en-US");
    expect(toTmdbLanguage("tr")).toBe("tr-TR");
  });

  it("recognizes supported translation rows", () => {
    expect(toLocaleFromTmdbTranslation({ language: "tr-TR" })).toBe("tr");
    expect(toLocaleFromTmdbTranslation({ language: "en-US" })).toBe("en");
    expect(toLocaleFromTmdbTranslation({ language: "tr" })).toBe("tr");
    expect(toLocaleFromTmdbTranslation({ iso639: "tr" })).toBe("tr");
    expect(toLocaleFromTmdbTranslation({ language: "tr-TR", iso639: "tr" })).toBe("tr");
    expect(toLocaleFromTmdbTranslation({ language: "de-DE", iso639: "de" })).toBeNull();
  });

  it("decides when an original-language verification fetch is needed", () => {
    expect(getOriginalLanguageVerificationCode("ja", "tr")).toBe("ja");
    expect(getOriginalLanguageVerificationCode("en", "tr")).toBeNull();
    expect(getOriginalLanguageVerificationCode("tr", "tr")).toBeNull();
    expect(getOriginalLanguageVerificationCode("", "tr")).toBeNull();
  });
});

describe("extractSupportedTranslations", () => {
  it("keeps trimmed non-empty Turkish fields and drops English/unsupported/empty rows", () => {
    const translations = extractSupportedTranslations({
      translations: [
        {
          language: "tr-TR",
          iso_639_1: "tr",
          data: {
            title: "  Esaretin Bedeli  ",
            overview: "  Bir bankacı...  ",
            tagline: "   ",
          },
        },
        {
          language: "en-US",
          iso_639_1: "en",
          data: { title: "The Shawshank Redemption", overview: "A banker..." },
        },
        {
          language: "de-DE",
          iso_639_1: "de",
          data: { title: "Die Verurteilten", overview: "Ein Banker..." },
        },
        {
          language: "tr-TR",
          iso_639_1: "tr",
          data: { title: "", overview: "", tagline: "" },
        },
      ],
    });

    expect(translations).toEqual({
      tr: {
        title: "Esaretin Bedeli",
        overview: "Bir bankacı...",
        tagline: null,
      },
    });
  });

  it("drops English-only and empty blocks", () => {
    expect(
      extractSupportedTranslations({
        translations: [
          { language: "en-US", iso_639_1: "en", data: { title: "English only" } },
        ],
      }),
    ).toEqual({});
    expect(extractSupportedTranslations({ translations: [] })).toEqual({});
    expect(extractSupportedTranslations(null)).toEqual({});
  });

  it("accepts the TV name field and merges partial rows for one locale", () => {
    const translations = extractSupportedTranslations({
      translations: [
        { language: "tr-TR", iso_639_1: "tr", data: { name: "Dizi Adı" } },
        { language: "tr", iso_639_1: "tr", data: { overview: "Dizi özeti", tagline: "Slogan" } },
      ],
    });

    expect(translations.tr).toEqual({
      title: "Dizi Adı",
      overview: "Dizi özeti",
      tagline: "Slogan",
    });
  });
});

describe("resolveLocalizedField", () => {
  it("accepts distinct Turkish text and returns English fallback when missing or equal", () => {
    expect(
      resolveLocalizedField({
        locale: "tr",
        localized: "Türkçe başlık",
        english: "English title",
      }),
    ).toEqual({ value: "Türkçe başlık", usedFallback: false });

    expect(
      resolveLocalizedField({ locale: "tr", localized: null, english: "English title" }),
    ).toEqual({ value: "English title", usedFallback: true });

    expect(
      resolveLocalizedField({ locale: "tr", localized: "English title", english: "English title" }),
    ).toEqual({ value: "English title", usedFallback: true });

    expect(
      resolveLocalizedField({ locale: "tr", localized: null, english: null }),
    ).toEqual({ value: null, usedFallback: false });
  });

  it("rejects original-language fallback, but accepts Turkish originals as Turkish", () => {
    expect(
      resolveLocalizedField({
        locale: "tr",
        localized: "君の名は。",
        english: "Your Name.",
        original: "君の名は。",
        originalLanguage: "ja",
      }),
    ).toEqual({ value: "Your Name.", usedFallback: true });

    expect(
      resolveLocalizedField({
        locale: "tr",
        localized: "Aşk Tesadüfleri Sever",
        english: "Love Likes Coincidences",
        original: "Aşk Tesadüfleri Sever",
        originalLanguage: "tr",
      }),
    ).toEqual({ value: "Aşk Tesadüfleri Sever", usedFallback: false });
  });

  it("accepts Turkish originals as Turkish even when the title matches English", () => {
    expect(
      resolveLocalizedField({
        locale: "tr",
        localized: "Bir Zamanlar Anadolu'da",
        english: "Bir Zamanlar Anadolu'da",
        original: "Bir Zamanlar Anadolu'da",
        originalLanguage: "tr",
      }),
    ).toEqual({ value: "Bir Zamanlar Anadolu'da", usedFallback: false });
  });

  it("leaves English untouched for the default locale", () => {
    expect(
      resolveLocalizedField({
        locale: "en",
        localized: "Türkçe",
        english: "English",
      }),
    ).toEqual({ value: "English", usedFallback: false });
  });
});
