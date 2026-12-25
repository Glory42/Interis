import { describe, expect, it } from "bun:test";
import { mergeLocalizedMediaItems } from "../../../src/infrastructure/tmdb/tmdb-translation.helper";

type ListItem = {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  original_title?: string;
  original_name?: string;
  original_language?: string;
  poster_path?: string | null;
};

const filmItem = (overrides: Partial<ListItem> = {}): ListItem => ({
  id: 1,
  title: "English title",
  overview: "English overview",
  original_title: "Original title",
  original_language: "en",
  poster_path: "/p.jpg",
  ...overrides,
});

describe("mergeLocalizedMediaItems", () => {
  it("merges translated Turkish fields and clears the fallback flag", () => {
    const merged = mergeLocalizedMediaItems(
      [filmItem({ title: "Türkçe başlık", overview: "Türkçe özet" })],
      [filmItem(), filmItem({ id: 2 })],
      { locale: "tr", titleField: "title", originalTitleField: "original_title" },
    );

    expect(merged[0]).toMatchObject({
      title: "Türkçe başlık",
      overview: "Türkçe özet",
      translationFallback: false,
    });
  });

  it("falls back per field to English with translationFallback true", () => {
    const merged = mergeLocalizedMediaItems(
      [filmItem({ title: "Türkçe başlık", overview: "English overview" })],
      [filmItem()],
      { locale: "tr", titleField: "title", originalTitleField: "original_title" },
    );

    expect(merged[0]).toMatchObject({
      title: "Türkçe başlık",
      overview: "English overview",
      translationFallback: true,
    });
  });

  it("never returns original-language text as Turkish for a non-English original", () => {
    const merged = mergeLocalizedMediaItems(
      [
        filmItem({
          title: "千と千尋の神隠し",
          overview: "千尋の物語",
          original_title: "千と千尋の神隠し",
          original_language: "ja",
        }),
      ],
      [
        filmItem({
          title: "Spirited Away",
          overview: "A young girl enters a spirit world",
          original_title: "千と千尋の神隠し",
          original_language: "ja",
        }),
      ],
      { locale: "tr", titleField: "title", originalTitleField: "original_title" },
    );

    expect(merged[0]).toMatchObject({
      title: "Spirited Away",
      overview: "A young girl enters a spirit world",
      translationFallback: true,
    });
    expect(merged[0]?.title).not.toBe("千と千尋の神隠し");
    expect(merged[0]?.overview).not.toContain("千尋");
  });

  it("falls back an unverified non-English-original overview when no original response exists", () => {
    const merged = mergeLocalizedMediaItems(
      [
        filmItem({
          title: "Ruhların Kaçışı",
          overview: "千尋の物語",
          original_title: "千と千尋の神隠し",
          original_language: "ja",
        }),
      ],
      [
        filmItem({
          title: "Spirited Away",
          overview: "English overview",
          original_title: "千と千尋の神隠し",
          original_language: "ja",
        }),
      ],
      { locale: "tr", titleField: "title", originalTitleField: "original_title" },
    );

    expect(merged[0]).toMatchObject({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      translationFallback: true,
    });
  });

  it("does not reinsert rejected localized title when the English title is empty", () => {
    const localized = filmItem({
      id: 1,
      title: "千と千尋の神隠し",
      overview: "千尋の物語",
      original_title: "千と千尋の神隠し",
      original_language: "ja",
    });
    const english = filmItem({
      id: 1,
      title: "",
      overview: "",
      original_title: "千と千尋の神隠し",
      original_language: "ja",
    });
    const merged = mergeLocalizedMediaItems([localized], [english], {
      locale: "tr",
      titleField: "title",
      originalTitleField: "original_title",
      originalItemsByLanguage: { ja: [localized] },
    });

    expect(merged[0]).toMatchObject({
      title: "",
      overview: "",
      translationFallback: true,
    });
  });

  it("treats an empty original-language overview field as unverified", () => {
    const localized = filmItem({
      id: 1,
      title: "Ruhların Kaçışı",
      overview: "千尋の物語",
      original_title: "千と千尋の神隠し",
      original_language: "ja",
    });
    const english = filmItem({
      id: 1,
      title: "Spirited Away",
      overview: "English overview",
      original_title: "千と千尋の神隠し",
      original_language: "ja",
    });
    const merged = mergeLocalizedMediaItems([localized], [english], {
      locale: "tr",
      titleField: "title",
      originalTitleField: "original_title",
      originalItemsByLanguage: {
        ja: [{ ...localized, title: "千と千尋の神隠し", overview: "" }],
      },
    });

    expect(merged[0]).toMatchObject({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      translationFallback: true,
    });
  });

  it("uses language-keyed original verification responses", () => {
    const item = {
      id: 1,
      title: "Ruhların Kaçışı",
      overview: "千尋の物語",
      original_title: "千と千尋の神隠し",
      original_language: "ja",
    };
    const english = {
      ...item,
      title: "Spirited Away",
      overview: "English overview",
    };
    const merged = mergeLocalizedMediaItems([item], [english], {
      locale: "tr",
      titleField: "title",
      originalTitleField: "original_title",
      originalItemsByLanguage: {
        ja: [{ ...item, title: "千と千尋の神隠し", overview: "千尋の物語" }],
      },
    });
    expect(merged[0]).toMatchObject({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      translationFallback: true,
    });
  });

  it("rejects a localized overview that matches the original-language response", () => {
    const merged = mergeLocalizedMediaItems(
      [filmItem({ title: "Ruhların Kaçışı", overview: "千尋の物語", original_language: "ja", original_title: "千と千尋の神隠し" })],
      [filmItem({ title: "Spirited Away", overview: "English overview", original_language: "ja", original_title: "千と千尋の神隠し" })],
      {
        locale: "tr",
        titleField: "title",
        originalTitleField: "original_title",
        originalItems: [filmItem({ id: 1, title: "千と千尋の神隠し", overview: "千尋の物語" })],
      },
    );

    expect(merged[0]).toMatchObject({
      title: "Ruhların Kaçışı",
      overview: "English overview",
      translationFallback: true,
    });
  });

  it("drops localized-only rows without an English counterpart and keeps Turkish originals", () => {
    const localizedJapanese = filmItem({
      id: 7,
      title: "Ruhların Kaçışı",
      overview: "千尋の物語",
      original_title: "千と千尋の神隠し",
      original_language: "ja",
    });
    expect(
      mergeLocalizedMediaItems([localizedJapanese], [], {
        locale: "tr",
        titleField: "title",
        originalTitleField: "original_title",
      }),
    ).toEqual([]);

    const turkishOriginal = filmItem({
      id: 9,
      title: "Türk Filmi",
      overview: "Türkçe özet",
      original_title: "Türk Filmi",
      original_language: "tr",
    });
    expect(
      mergeLocalizedMediaItems([turkishOriginal], [], {
        locale: "tr",
        titleField: "title",
        originalTitleField: "original_title",
      }),
    ).toMatchObject([{ title: "Türk Filmi", overview: "Türkçe özet", translationFallback: false }]);
  });

  it("supports TV name fields and Turkish originals", () => {
    const merged = mergeLocalizedMediaItems(
      [{ id: 5, name: "Kurtlar Vadisi", overview: "Dizi özeti", original_name: "Kurtlar Vadisi", original_language: "tr" }],
      [{ id: 5, name: "Valley of the Wolves", overview: "Series overview", original_name: "Kurtlar Vadisi", original_language: "tr" }],
      { locale: "tr", titleField: "name", originalTitleField: "original_name" },
    );

    expect(merged[0]).toMatchObject({
      name: "Kurtlar Vadisi",
      overview: "Dizi özeti",
      translationFallback: false,
    });
  });

  it("returns English items without fallback for the default locale", () => {
    const merged = mergeLocalizedMediaItems([filmItem()], [filmItem()], {
      locale: "en",
      titleField: "title",
      originalTitleField: "original_title",
    });
    expect(merged[0]?.translationFallback).toBe(false);
  });
});
