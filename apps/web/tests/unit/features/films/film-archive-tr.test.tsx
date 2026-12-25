import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { FilmArchivePage } from "@/features/films/components/FilmArchivePage";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const archiveResponse = {
  totalCount: 1,
  filteredCount: 1234,
  selectedGenre: null,
  selectedLanguage: null,
  selectedSort: "trending",
  selectedPeriod: "all_time",
  featuredMovie: {
    tmdbId: 550,
    title: "Dövüş Kulübü",
    posterPath: "/poster.jpg",
    backdropPath: "/backdrop.jpg",
    releaseDate: "1999-10-15",
    releaseYear: 1999,
    director: "David Fincher",
    translationFallback: false,
  },
  availableGenres: [],
  page: 1,
  limit: 30,
  hasMore: false,
  nextPage: null,
  items: [
    {
      tmdbId: 550,
      title: "Dövüş Kulübü",
      posterPath: "/poster.jpg",
      backdropPath: "/backdrop.jpg",
      releaseDate: "1999-10-15",
      releaseYear: 1999,
      director: "David Fincher",
      languageCode: "en",
      genres: [{ id: 18, name: "Dram" }],
      primaryGenre: "Dram",
      logCount: 0,
      avgRatingOutOfTen: 8.4,
      tmdbRatingOutOfTen: 8.4,
      ratedLogCount: 0,
      viewerHasLogged: true,
      viewerWatchlisted: false,
      translationFallback: false,
    },
  ],
};

describe("FilmArchivePage in Turkish", () => {
  it("renders Turkish chrome, counts, dates and card labels", async () => {
    setActiveLocale("tr", { persist: false });
    const requests: string[] = [];
    server.use(
      http.get("*/api/movies/archive", ({ request }) => {
        requests.push(new URL(request.url).search);
        return HttpResponse.json(archiveResponse);
      }),
    );

    const { container } = renderWithProviders(<FilmArchivePage />, { routePath: "/movies" });

    expect(await screen.findByRole("heading", { level: 1, name: "Filmler" })).toBeInTheDocument();
    expect(await screen.findByText("1.234 başlık · kaydedildi, filtrelenmedi.")).toBeInTheDocument();
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
    expect(screen.getByText("Interis · Filmler · Popüler")).toBeInTheDocument();
    expect(screen.getByText(/^HF \d+ · /)).toBeInTheDocument();
    expect(screen.getByText("Yönetmen: David Fincher")).toBeInTheDocument();
    expect(screen.getByText("Dram · İngilizce")).toBeInTheDocument();
    expect(screen.getByText("Makara 01/01 · TMDB 8,4")).toBeInTheDocument();
    expect(container).toHaveTextContent("Gösterilen: tüm türler, popüler, tüm diller.");

    expect(screen.getByAltText("Dövüş Kulübü afişi")).toBeInTheDocument();
    expect(screen.getByText("İzlendi")).toBeInTheDocument();
    expect(screen.getAllByText("Dövüş Kulübü").length).toBeGreaterThan(0);
    expect(screen.getByText("8,4")).toBeInTheDocument();
    expect(requests.length).toBeGreaterThan(0);
    expect(requests[0]).toContain("locale=tr");
  });

  it("opens localized filters and loads the chosen sort and period", async () => {
    setActiveLocale("tr", { persist: false });
    const queries: string[] = [];
    server.use(
      http.get("*/api/movies/archive", ({ request }) => {
        queries.push(new URL(request.url).search);
        return HttpResponse.json(archiveResponse);
      }),
    );
    const user = userEvent.setup();
    const { container } = renderWithProviders(<FilmArchivePage />, { routePath: "/movies" });

    await screen.findByRole("heading", { level: 1, name: "Filmler" });
    await user.click(screen.getByRole("button", { name: /popüler/i }));
    await user.click(await screen.findByRole("menuitemradio", { name: "En yeni çıkış" }));

    await waitFor(() =>
      expect(queries.some((query) => query.includes("sort=release_desc") && query.includes("period=this_year"))).toBe(
        true,
      ),
    );
    expect(container).toHaveTextContent(
      "Gösterilen: tüm türler, en yeni çıkış, bu yıl, tüm diller.",
    );
  });
});
