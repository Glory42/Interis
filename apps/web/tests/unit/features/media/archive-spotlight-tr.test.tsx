import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { ArchiveSpotlight } from "@/features/media/archive/ArchiveSpotlight";

const items = [
  {
    tmdbId: 550,
    title: "Dövüş Kulübü",
    year: 1999,
    credit: "Yönetmen: David Fincher",
    backdropUrl: "/a.jpg",
    meta: "Dram · İngilizce",
    tmdbRating: 8.4,
  },
  {
    tmdbId: 680,
    title: "Ucuz Roman",
    year: 1994,
    credit: null,
    backdropUrl: "/b.jpg",
    meta: "Suç · İngilizce",
    tmdbRating: null,
  },
];

describe("ArchiveSpotlight in Turkish", () => {
  it("localizes week labels, reel numbers and tick aria labels", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    renderWithProviders(
      <ArchiveSpotlight
        kindLabel="Filmler"
        modeLabel="Popüler"
        tone="film"
        detailRoute="/movies/$tmdbId"
        items={items}
        now={new Date(2026, 10, 6)}
      />,
    );

    expect(await screen.findByText("Interis · Filmler · Popüler")).toBeInTheDocument();
    expect(screen.getByText("HF 45 · KAS 2–8")).toBeInTheDocument();
    expect(screen.getByText("Makara 01/02 · TMDB 8,4")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "2 içinden 2. öğeyi göster" }));
    expect(screen.getByText("Makara 02/02")).toBeInTheDocument();
  });

  it("localizes the loading frame status", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <ArchiveSpotlight
        kindLabel="Filmler"
        modeLabel="Popüler"
        tone="film"
        detailRoute="/movies/$tmdbId"
        items={[]}
        isLoading
        now={new Date(2026, 10, 6)}
      />,
    );

    const status = await screen.findByRole("status", {
      name: "filmler · popüler yükleniyor",
    });
    expect(status).toHaveTextContent("Interis · Filmler · Popüler");
    expect(status).toHaveTextContent("HF 45 · KAS 2–8");
  });
});
