import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { RecapBanner } from "@/features/interis-wrap/components/RecapBanner";
import { RecapEntryCard } from "@/features/interis-wrap/components/RecapEntryCard";

describe("recap entry points (Turkish)", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it("renders the December banner in Turkish and remembers dismissal", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <RecapBanner userId="u1" username="glory42" now={new Date(2026, 11, 1)} />,
    );

    expect(await screen.findByText("2026 Interis Wrap hazır.")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "2026 Interis Wrap" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Yerini al →" })).toHaveAttribute(
      "href",
      "/recap/glory42/2026",
    );
    await user.click(screen.getByRole("button", { name: "Kapat" }));
    expect(screen.queryByText("2026 Interis Wrap hazır.")).not.toBeInTheDocument();
  });

  it("renders the entry card in Turkish for a partial and a full year", async () => {
    const first = renderWithProviders(
      <RecapEntryCard username="glory42" now={new Date(2026, 10, 16)} />,
    );
    expect(await screen.findByRole("link", { name: /2026 Interis Wrap'ın/ })).toHaveAttribute(
      "href",
      "/recap/glory42/2026",
    );
    expect(screen.getByText("Interis Wrap")).toBeInTheDocument();
    expect(screen.getByText("Şimdiye kadar")).toBeInTheDocument();
    expect(screen.getByText("Oynat →")).toBeInTheDocument();
    first.unmount();

    renderWithProviders(<RecapEntryCard username="glory42" now={new Date(2027, 0, 10)} />);
    expect(await screen.findByRole("link", { name: /2026 Interis Wrap'ın/ })).toBeInTheDocument();
    expect(screen.getByText("Tam yıl")).toBeInTheDocument();
  });
});
