import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { groupWatchProviders } from "@/features/media/watch-providers/group-watch-providers";
import { WhereToWatch } from "@/features/media/watch-providers/WhereToWatch";
import type { WatchProviders } from "@/features/media/watch-providers/api";

const provider = (providerId: number, name: string, displayPriority: number) => ({
  providerId,
  name,
  logoPath: `/logo-${providerId}.png`,
  displayPriority,
});

const empty: WatchProviders = {
  region: "US",
  link: null,
  flatrate: [],
  free: [],
  ads: [],
  rent: [],
  buy: [],
  availableRegions: [],
};

const usProviders: WatchProviders = {
  ...empty,
  link: "https://www.themoviedb.org/movie/550/watch?locale=US",
  flatrate: [provider(8, "Streamflix", 2)],
  rent: [provider(3, "Rent Store", 1)],
  availableRegions: ["GB", "US"],
};

describe("watch providers in Turkish", () => {
  it("localizes the group labels", () => {
    setActiveLocale("tr", { persist: false });
    expect(groupWatchProviders(usProviders).map((group) => group.label)).toEqual([
      "İzle",
      "Kirala",
    ]);
  });

  it("renders Turkish heading, region, provider aria labels and switches regions", async () => {
    setActiveLocale("tr", { persist: false });
    window.localStorage.setItem("interis:watch-region", "US");
    server.use(
      http.get("*/api/movies/:tmdbId/watch-providers", ({ request }) => {
        const region = new URL(request.url).searchParams.get("region") ?? "US";
        const body =
          region === "GB"
            ? {
                ...empty,
                region: "GB",
                buy: [provider(4, "Buy Shop", 1)],
                availableRegions: ["GB", "US"],
              }
            : usProviders;
        return HttpResponse.json(body);
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<WhereToWatch kind="film" tmdbId={550} accent="var(--film)" />);

    expect(await screen.findByText("Nerede izlenir")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "İzle" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Rent Store üzerinden Kirala" })).toBeInTheDocument();
    expect(screen.getByText("Veri kaynağı")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "JustWatch" })).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Bölge: Amerika Birleşik Devletleri" }),
    );
    await user.click(screen.getByRole("menuitemradio", { name: /Birleşik Krallık/ }));

    expect(
      await screen.findByRole("link", { name: "Buy Shop üzerinden Satın al" }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem("interis:watch-region")).toBe("GB");
  });
});
