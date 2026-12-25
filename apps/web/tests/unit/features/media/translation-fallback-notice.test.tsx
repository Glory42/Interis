import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { TranslationFallbackNotice } from "@/features/media/detail/TranslationFallbackNotice";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { renderWithProviders } from "../../../support/render/render-with-providers";

describe("TranslationFallbackNotice", () => {
  it("renders the Turkish fallback copy", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<TranslationFallbackNotice />);

    expect(await screen.findByRole("note")).toHaveTextContent(
      "Bu başlık için henüz Türkçe çeviri yok — İngilizce gösteriliyor.",
    );
  });

  it("renders the English fallback copy", async () => {
    setActiveLocale("en", { persist: false });
    renderWithProviders(<TranslationFallbackNotice />);

    expect(await screen.findByRole("note")).toHaveTextContent(
      "No Turkish translation yet — showing English.",
    );
  });
});
