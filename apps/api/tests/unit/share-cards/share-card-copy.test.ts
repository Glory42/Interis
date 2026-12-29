import { describe, expect, it } from "bun:test";
import {
  cardIntlLocale,
  cardLabel,
  cardUpper,
  formatCardDecimal,
  formatCardEntryCount,
  formatCardNumber,
  shareCardCopy,
} from "../../../src/infrastructure/share-cards/share-card-copy";

describe("share card copy", () => {
  it("keeps English labels and number formatting unchanged", () => {
    const copy = shareCardCopy("en");
    expect(copy.mediaKindSeries).toBe("TV");
    expect(copy.review).toBe("Review");
    expect(copy.recapFullHeading(2025)).toBe("2025 Interis Wrap");
    expect(copy.storyFullFooter).toBe("A YEAR IN THE DARK");
    expect(cardIntlLocale("en")).toBe("en-US");
    expect(formatCardNumber(1000, "en")).toBe("1,000");
    expect(formatCardDecimal(8.5, "en")).toBe("8.5");
    expect(cardLabel("Dizi", "en")).toBe("Dizi");
    expect(cardUpper("dizi", "en")).toBe("DIZI");
    expect(formatCardEntryCount(1000, "en")).toBe("1000");
  });

  it("provides Turkish card copy, casing and Intl formatting", () => {
    const copy = shareCardCopy("tr");
    expect(copy.mediaKindFilm).toBe("Film");
    expect(copy.mediaKindSeries).toBe("Dizi");
    expect(copy.review).toBe("İnceleme");
    expect(copy.containsSpoilers).toBe("SPOILER İÇERİR");
    expect(copy.interisWrap).toBe("Interis Wrap");
    expect(copy.recapFullHeading(2025)).toBe("2025 Interis Wrap");
    expect(copy.recapPartialHeading(2025)).toBe("2025 şimdiye kadar");
    expect(copy.storyThisYear).toBe("BU YIL SEN:");
    expect(copy.storyFilmOfYear).toBe("YILIN FİLMİ");
    expect(cardIntlLocale("tr")).toBe("tr-TR");
    expect(cardLabel("Dizi kayıtları", "tr")).toBe("DİZİ KAYITLARI");
    expect(formatCardNumber(1000, "tr")).toBe("1.000");
    expect(formatCardDecimal(8.5, "tr")).toBe("8,5");
    expect(cardUpper("dizi", "tr")).toBe("DİZİ");
    expect(formatCardEntryCount(1000, "tr")).toBe("1.000");
  });
});
