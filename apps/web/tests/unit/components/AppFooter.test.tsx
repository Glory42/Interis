import { describe, expect, it } from "vitest";
import { act, screen, within } from "@testing-library/react";
import { renderWithProviders } from "../../support/render/render-with-providers";
import { AppFooter } from "@/components/layout/AppFooter";
import { setActiveLocale } from "@/features/locale/locale-runtime";

describe("AppFooter", () => {
  it("shows brand, motto and product links on top with legal links on their own row; no TMDB credit", async () => {
    renderWithProviders(<AppFooter now={new Date(2026, 0, 1, 14, 0)} />);

    const footer = await screen.findByRole("contentinfo");
    expect(footer).toHaveTextContent("Interis");
    expect(footer).toHaveTextContent("Logged, not filtered");

    const product = screen.getByRole("navigation", { name: "Footer" });
    expect(product).toHaveTextContent("Developer·Docs");
    expect(within(product).getByRole("link", { name: "Developer" })).toHaveAttribute(
      "href",
      "/developer",
    );
    expect(within(product).getByRole("link", { name: "Docs" })).toHaveAttribute(
      "href",
      "https://docs.interis.gorkemkaryol.dev",
    );

    const legal = screen.getByRole("navigation", { name: "Legal" });
    expect(within(legal).getByRole("link", { name: "Privacy" })).toHaveAttribute(
      "href",
      "/legal/privacy",
    );
    expect(within(legal).getByRole("link", { name: "Terms" })).toHaveAttribute(
      "href",
      "/legal/terms",
    );
    expect(within(legal).getByRole("link", { name: "Cookies" })).toHaveAttribute(
      "href",
      "/legal/cookies",
    );
    expect(within(legal).getByRole("link", { name: "KVKK" })).toHaveAttribute(
      "href",
      "/legal/kvkk",
    );
    expect(within(legal).getByRole("link", { name: "Gizlilik (TR)" })).toHaveAttribute(
      "href",
      "/legal/privacy-tr",
    );
    expect(within(legal).getByRole("link", { name: "Koşullar (TR)" })).toHaveAttribute(
      "href",
      "/legal/terms-tr",
    );
    expect(within(legal).getByRole("link", { name: "Çerezler (TR)" })).toHaveAttribute(
      "href",
      "/legal/cookies-tr",
    );

    expect(screen.queryByText(/not endorsed or certified by TMDB/)).not.toBeInTheDocument();
  });

  it("labels English and Turkish legal documents in the Turkish footer", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<AppFooter now={new Date(2026, 0, 1, 14, 0)} />);
    const legal = await screen.findByRole("navigation", { name: "Yasal" });
    expect(within(legal).getByRole("link", { name: "Privacy (EN)" })).toHaveAttribute(
      "href",
      "/legal/privacy",
    );
    expect(within(legal).getByRole("link", { name: "Gizlilik" })).toHaveAttribute(
      "href",
      "/legal/privacy-tr",
    );
    expect(within(legal).getByRole("link", { name: "Koşullar" })).toHaveAttribute(
      "href",
      "/legal/terms-tr",
    );
    expect(within(legal).getByRole("link", { name: "Çerezler" })).toHaveAttribute(
      "href",
      "/legal/cookies-tr",
    );
    act(() => {
      setActiveLocale("en", { persist: false });
    });
  });

  it("switches the motto during the late show", async () => {
    renderWithProviders(<AppFooter now={new Date(2026, 0, 1, 1, 30)} />);

    const footer = await screen.findByRole("contentinfo");
    expect(footer).toHaveTextContent("Late show · back tomorrow");
  });

  it("wishes a merry screening in Red Room", async () => {
    document.documentElement.dataset.themeId = "red-room";
    renderWithProviders(<AppFooter now={new Date(2026, 0, 1, 14, 0)} />);

    const footer = await screen.findByRole("contentinfo");
    expect(footer).toHaveTextContent("Merry screening · logged, not filtered");
  });
});
