import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../support/render/render-with-providers";
import { AppFooter } from "@/components/layout/AppFooter";

describe("AppFooter", () => {
  it("lines up with the navbar: Interis left, the motto centred, links right; no TMDB credit", async () => {
    renderWithProviders(<AppFooter now={new Date(2026, 0, 1, 14, 0)} />);

    const footer = await screen.findByRole("contentinfo");
    const [left, middle, right] = Array.from(footer.firstElementChild!.children);
    expect(left).toHaveTextContent("Interis");
    expect(middle).toHaveTextContent("Logged, not filtered");
    expect(right).toHaveTextContent("Developer·Docs");
    expect(screen.getByRole("link", { name: "Developer" })).toHaveAttribute("href", "/developer");
    expect(screen.queryByText(/not endorsed or certified by TMDB/)).not.toBeInTheDocument();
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
