import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { UpNextPage } from "@/features/tv/components/up-next/UpNextPage";
import { UpNextStrip } from "@/features/tv/components/up-next/UpNextStrip";
import { UpNextButton } from "@/features/tv/components/up-next/UpNextButton";
import type { UpNextItem, UpNextResponse } from "@/features/tv/api";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const series = { tmdbId: 1396, title: "Breaking Bad", posterPath: null, backdropPath: null };

const item = (episodeNumber: number, overrides: Partial<UpNextItem> = {}): UpNextItem => ({
  series,
  episode: {
    seasonNumber: 2,
    episodeNumber,
    name: `Bölüm başlığı ${episodeNumber}`,
    stillPath: null,
    airDate: "2009-03-08",
    runtime: 47,
  },
  seasonEpisodeCount: 13,
  watchedEpisodesCount: 11,
  numberOfEpisodes: 62,
  lastWatchedAt: "2026-11-15T20:00:00.000Z",
  newEpisodesCount: 0,
  ...overrides,
});

const response = (overrides: Partial<UpNextResponse> = {}): UpNextResponse => ({
  today: "2026-11-16",
  upNext: [],
  airingSoon: [],
  ...overrides,
});

beforeEach(() => {
  setActiveLocale("tr", { persist: false });
});

describe("UpNextPage in Turkish", () => {
  it("renders Turkish overview, queue rows, dates, runtimes and airing soon", async () => {
    server.use(
      http.get("*/api/serials/up-next", () =>
        HttpResponse.json(
          response({
            upNext: [
              item(4),
              item(1, {
                series: { ...series, tmdbId: 7, title: "Severance" },
                newEpisodesCount: 3,
              }),
            ],
            airingSoon: [
              {
                date: "2026-11-16",
                episodes: [
                  {
                    series: { ...series, tmdbId: 8, title: "Slow Horses" },
                    episode: item(6).episode,
                    source: "watching",
                  },
                ],
              },
              {
                date: "2026-11-17",
                episodes: [
                  {
                    series: { ...series, tmdbId: 9, title: "Andor" },
                    episode: item(1).episode,
                    source: "watchlist",
                  },
                ],
              },
            ],
          }),
        ),
      ),
    );

    renderWithProviders(<UpNextPage />);

    expect(await screen.findByRole("heading", { level: 1, name: "Sıradakiler" })).toBeInTheDocument();
    expect(
      await screen.findByText("2 dizi devam ediyor · Önümüzdeki 14 günde 2 bölüm"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Dizilere göz at/ })).toHaveAttribute("href", "/serials");

    const fresh = await screen.findByRole("region", { name: "Son izlediğinden beri yeni" });
    expect(within(fresh).getByText("Severance")).toBeInTheDocument();
    expect(within(fresh).getByText("3 yeni")).toBeInTheDocument();

    const other = screen.getByRole("region", { name: "İzlemeye devam et" });
    expect(within(other).getByText("Breaking Bad")).toBeInTheDocument();
    expect(within(other).getAllByText("11/62 böl").length).toBeGreaterThan(0);
    expect(
      within(other).getByRole("button", {
        name: "Breaking Bad S02E04 bölümünü izlendi olarak işaretle",
      }),
    ).toBeInTheDocument();
    expect(within(other).getAllByText("S02 · E04 · 47dk · 8 Mar").length).toBeGreaterThan(0);

    expect(screen.getByRole("region", { name: "Yakında yayınlanacak" })).toBeInTheDocument();
    const today = screen.getByRole("region", { name: "Bugün" });
    expect(within(today).getByText("Slow Horses")).toBeInTheDocument();
    expect(within(today).getByText("Kas")).toBeInTheDocument();

    const tomorrow = screen.getByRole("region", { name: "Yarın" });
    expect(within(tomorrow).getByText("Andor")).toBeInTheDocument();
    expect(within(tomorrow).getByText("İzleme listesi")).toBeInTheDocument();
  });

  it("shows Turkish empty states", async () => {
    server.use(http.get("*/api/serials/up-next", () => HttpResponse.json(response())));

    renderWithProviders(<UpNextPage />);

    expect(await screen.findByText("Sıradaki bir şey yok")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Herhangi bir dizide bir bölümü izlendi işaretle; sonraki bölüm burada görünsün.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Yakında yayınlanan bir şey yok")).toBeInTheDocument();
    expect(
      screen.getByText(
        "İzlediğin veya izleme listene eklediğin dizilerin önümüzdeki iki haftada yeni bölümü yok.",
      ),
    ).toBeInTheDocument();
  });

  it("shows Turkish load error copy", async () => {
    server.use(
      http.get("*/api/serials/up-next", () =>
        HttpResponse.json({ error: { message: "boom" } }, { status: 500 }),
      ),
    );

    renderWithProviders(<UpNextPage />);

    expect(await screen.findByText("Sıradakiler yüklenemedi")).toBeInTheDocument();
  });
});

describe("UpNext cards and strip in Turkish", () => {
  it("renders the strip heading, link and compact cards", async () => {
    server.use(
      http.get("*/api/serials/up-next", () =>
        HttpResponse.json(
          response({
            upNext: [
              item(4, { newEpisodesCount: 2 }),
              item(5, { series: { ...series, tmdbId: 2, title: "Severance" } }),
              item(6, { series: { ...series, tmdbId: 3, title: "Andor" } }),
            ],
          }),
        ),
      ),
    );

    renderWithProviders(<UpNextStrip enabled />);

    expect(await screen.findByText("Bölüm başlığı 4")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Sıradakiler" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tümünü gör →" })).toHaveAttribute("href", "/serials/up-next");
    expect(screen.getByText("2 yeni")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Breaking Bad S02E04 bölümünü izlendi olarak işaretle" }),
    ).toBeInTheDocument();
    expect(screen.getByText("S02 · E04 · 47dk · 8 Mar")).toBeInTheDocument();
  });

  it("labels the TV archive Up next link with a Turkish show count", async () => {
    server.use(
      http.get("*/api/serials/up-next", () => HttpResponse.json(response({ upNext: [item(4)] }))),
    );

    renderWithProviders(<UpNextButton />);

    expect(
      await screen.findByRole("link", { name: "Sıradakiler: 1 dizi bekliyor" }),
    ).toHaveAttribute("href", "/serials/up-next");
    expect(screen.getByText("Sıradakiler")).toBeInTheDocument();
  });
});
