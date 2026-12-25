import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { TvArchivePage } from "@/features/tv/components/TvArchivePage";
import { ListSeriesRow } from "@/features/tv/components/series-archive/ListSeriesRow";
import { getSeriesStateLabel } from "@/features/tv/components/series-archive/utils";
import type { SeriesArchiveItem } from "@/features/tv/api";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const archiveItem: SeriesArchiveItem = {
  tmdbId: 1399,
  title: "Game of Thrones",
  posterPath: null,
  backdropPath: null,
  firstAirDate: "2011-04-17",
  firstAirYear: 2011,
  creator: "David Benioff",
  network: "HBO",
  languageCode: "en",
  genres: [{ id: 10765, name: "Bilim Kurgu & Fantastik" }],
  primaryGenre: "Bilim Kurgu & Fantastik",
  logCount: 1234,
  avgRatingOutOfTen: 8.5,
  tmdbRatingOutOfTen: 8.9,
  ratedLogCount: 10,
  numberOfEpisodes: 73,
  viewerHasLogged: false,
  viewerWatchlisted: true,
  viewerFullyWatched: false,
  viewerHasProgress: false,
  translationFallback: false,
};

const archiveResponse = (sort = "trending") => ({
  totalCount: 1,
  filteredCount: 1234,
  selectedGenre: null,
  selectedLanguage: null,
  selectedSort: sort,
  selectedPeriod: "all_time",
  featuredSeries: null,
  availableGenres: [],
  page: 1,
  limit: 20,
  hasMore: false,
  nextPage: null,
  items: [archiveItem],
});

beforeEach(() => {
  setActiveLocale("tr", { persist: false });
});

describe("TvArchivePage in Turkish", () => {
  it("renders Turkish archive chrome, cards, counts and filter options", async () => {
    const user = userEvent.setup();
    let requestedSort = "";
    server.use(
      http.get("*/api/serials/archive", ({ request }) => {
        requestedSort = new URL(request.url).searchParams.get("sort") ?? "";
        return HttpResponse.json(archiveResponse(requestedSort || "trending"));
      }),
      http.get("*/api/serials/up-next", () =>
        HttpResponse.json({ today: "2026-11-16", upNext: [], airingSoon: [] }),
      ),
    );

    renderWithProviders(<TvArchivePage />);

    expect(await screen.findByRole("heading", { name: "Diziler" })).toBeInTheDocument();
    expect(await screen.findByText(/1\.234 başlık/)).toBeInTheDocument();

    const card = await screen.findByRole("link", { name: /Game of Thrones/ });
    expect(within(card).getByText("Sırada")).toBeInTheDocument();
    expect(within(card).getByText("David Benioff · 2011")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^trend$/i }));
    expect(screen.getByRole("menuitemradio", { name: "En çok kaydedilen" })).toBeInTheDocument();
    expect(screen.getByRole("menuitemradio", { name: "Başlık A-Z" })).toBeInTheDocument();
    await user.click(screen.getByRole("menuitemradio", { name: "En çok kaydedilen" }));

    await waitFor(() => expect(requestedSort).toBe("logs_desc"));
    expect(await screen.findByRole("button", { name: /^en çok kaydedilen$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /bu yıl/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /tüm diller/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /tüm diller/i }));
    expect(await screen.findByRole("menuitemradio", { name: "İngilizce" })).toBeInTheDocument();
    expect(screen.getByRole("menuitemradio", { name: "Tüm diller" })).toBeInTheDocument();
  });

  it("re-renders filter labels in Turkish after switching language without reload", async () => {
    setActiveLocale("en", { persist: false });
    server.use(
      http.get("*/api/serials/archive", () => HttpResponse.json(archiveResponse())),
      http.get("*/api/serials/up-next", () =>
        HttpResponse.json({ today: "2026-11-16", upNext: [], airingSoon: [] }),
      ),
    );

    renderWithProviders(<TvArchivePage />);

    expect(await screen.findByRole("heading", { name: "TV" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^trending$/i })).toBeInTheDocument();

    act(() => {
      setActiveLocale("tr", { persist: false });
    });

    expect(await screen.findByRole("heading", { name: "Diziler" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^trend$/i })).toBeInTheDocument();
    expect(await screen.findByText(/1\.234 başlık/)).toBeInTheDocument();
  });

  it("shows Turkish empty and error copy", async () => {
    server.use(
      http.get("*/api/serials/archive", () =>
        HttpResponse.json({ ...archiveResponse(), filteredCount: 0, items: [] }),
      ),
      http.get("*/api/serials/up-next", () =>
        HttpResponse.json({ today: "2026-11-16", upNext: [], airingSoon: [] }),
      ),
    );

    const { unmount } = renderWithProviders(<TvArchivePage />);
    expect(await screen.findByText("Bu filtrelerle eşleşen başlık yok.")).toBeInTheDocument();
    unmount();

    server.use(
      http.get("*/api/serials/archive", () =>
        HttpResponse.json({ error: { message: "boom" } }, { status: 500 }),
      ),
    );
    renderWithProviders(<TvArchivePage />);
    expect(await screen.findByText("Dizi arşivi şu anda yüklenemedi.")).toBeInTheDocument();
  });
});

describe("ListSeriesRow in Turkish", () => {
  it("formats ratings, log counts and state labels for the active locale", async () => {
    renderWithProviders(
      <ListSeriesRow series={archiveItem} rank={1} ratingSource="user" />,
    );

    expect(await screen.findByText("8,5")).toBeInTheDocument();
    expect(screen.getByText("1.234")).toBeInTheDocument();
    expect(screen.getByAltText("Game of Thrones posteri")).toBeInTheDocument();
    expect(screen.getByText("David Benioff · 2011")).toBeInTheDocument();

    const unknown = { ...archiveItem, creator: null, firstAirYear: null, firstAirDate: null };
    expect(getSeriesStateLabel({ ...unknown, viewerWatchlisted: false, viewerFullyWatched: true })).toBe("İzlendi");
    expect(getSeriesStateLabel({ ...unknown, viewerWatchlisted: true })).toBe("Sırada");
  });
});
