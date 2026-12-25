import { beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { SeriesDetailPage } from "@/features/tv/components/SeriesDetailPage";
import { SeasonsHeading } from "@/features/tv/components/series-detail/SeasonsHeading";
import { SeriesProgressPanel } from "@/features/tv/components/series-detail/SeriesProgressPanel";
import { EpisodeRow } from "@/features/tv/components/series-detail/EpisodeRow";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import type { SeriesDetailResponse } from "@/features/tv/api";
import { buildSeriesFactRows } from "@/features/tv/components/series-detail/facts";

const season = {
  id: 1,
  seasonNumber: 1,
  name: "1. Sezon",
  episodeCount: 10,
  airDate: "2011-04-17",
  posterPath: null,
  viewerInteraction: null,
  translationFallback: false,
};

const detail = (translationFallback = false): SeriesDetailResponse => ({
  series: {
    id: 1,
    tmdbId: 1399,
    title: "Taht Oyunları",
    originalTitle: "Game of Thrones",
    posterPath: null,
    backdropPath: null,
    firstAirDate: "2011-04-17",
    firstAirYear: 2011,
    lastAirDate: "2019-05-19",
    creator: "David Benioff",
    creators: [
      {
        tmdbPersonId: 66633,
        slug: "david-benioff",
        name: "David Benioff",
        profilePath: null,
        knownForDepartment: "Writing",
        routeRole: "director",
        character: null,
        job: "Creator",
        department: "Production",
      },
    ],
    cast: [],
    crew: [],
    network: "HBO",
    episodeRuntime: 60,
    numberOfSeasons: 1,
    numberOfEpisodes: 10,
    status: "Ended",
    overview: null,
    tagline: null,
    languageCode: "en",
    genres: [{ id: 10765, name: "Bilim Kurgu & Fantastik" }],
    globalRating: 8.9,
    globalRatingVoteCount: 100,
    inProduction: false,
    seasons: [season],
    translationFallback,
  },
  logsCount: 0,
  reviewCount: 0,
  userRating: null,
  reviewsSort: "popular",
  reviews: [],
  reviewsPage: 1,
  reviewsLimit: 10,
  reviewsHasMore: false,
  ratingBreakdown: { totalRatedReviews: 10, averageRating: 8.9, buckets: [] },
  similar: [{ tmdbId: 2, title: "Benzer Dizi", posterPath: null, firstAirYear: 2012, translationFallback: false }],
  viewerTracking: {
    watchedEpisodesCount: 3,
    watchedEpisodes: [1, 2, 3].map((episodeNumber) => ({ seasonNumber: 1, episodeNumber })),
    currentEpisode: { seasonNumber: 1, episodeNumber: 4, name: "Toprağa Giden" },
    ratingsCount: 0,
    likesCount: 0,
    reviewsCount: 0,
  },
});

const seasonDetailResponse = {
  tmdbId: 1399,
  season: {
    id: 1,
    seasonNumber: 1,
    name: "1. Sezon",
    overview: null,
    airDate: "2011-04-17",
    posterPath: null,
    episodeCount: 1,
    translationFallback: false,
  },
  episodes: [
    {
      id: 101,
      seasonNumber: 1,
      episodeNumber: 1,
      name: "Kış Geliyor",
      overview: "Kuzeyde kış yaklaşıyor.",
      airDate: "2011-04-17",
      stillPath: null,
      runtimeMinutes: 60,
      runtimeLabel: "45 dk",
      viewerInteraction: null,
      translationFallback: false,
    },
  ],
};

const renderSeriesDetail = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, null);
  return renderWithProviders(<SeriesDetailPage tmdbId={1399} />, { queryClient });
};

beforeEach(() => {
  setActiveLocale("tr", { persist: false });
});

describe("SeriesDetailPage in Turkish", () => {
  it("renders Turkish detail, seasons, episode rows, facts and formatted numbers", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("*/api/serials/1399/detail", () => HttpResponse.json(detail(true))),
      http.get("*/api/serials/1399/seasons/1", () => HttpResponse.json(seasonDetailResponse)),
    );

    renderSeriesDetail();

    expect(await screen.findByRole("heading", { name: "Taht Oyunları" })).toBeInTheDocument();
    expect(screen.getByRole("note")).toHaveTextContent(
      "Bu başlık için henüz Türkçe çeviri yok — İngilizce gösteriliyor.",
    );
    expect(screen.getByRole("link", { name: "Diziler" })).toBeInTheDocument();
    expect(screen.getByText("Oluşturan")).toBeInTheDocument();
    expect(screen.getByText("Bu dizi için özet mevcut değil.")).toBeInTheDocument();
    expect(screen.getByText("Sezonlar / Bölümler")).toBeInTheDocument();
    expect(screen.getByText("İlk yayın")).toBeInTheDocument();
    expect(screen.getAllByText("8,9").length).toBeGreaterThan(0);
    expect(screen.getByText("60 dk / bölüm")).toBeInTheDocument();
    expect(screen.getAllByText("17 Nis 2011").length).toBeGreaterThan(0);

    expect(screen.getByRole("heading", { level: 2, name: "Sezonlar" })).toBeInTheDocument();
    expect(screen.getByText("3/10 bölüm · Sıradaki S01E04")).toBeInTheDocument();
    expect(screen.getByText("1. Sezon")).toBeInTheDocument();
    expect(screen.getByText("10 BÖL · 2011")).toBeInTheDocument();
    expect(await screen.findByText("E01")).toBeInTheDocument();
    expect(screen.getByText(/45 dk · 17 Nis 2011/)).toBeInTheDocument();

    const episodeToggle = await screen.findByRole("button", { name: /Kış Geliyor/ });
    await user.click(episodeToggle);
    expect(screen.getByText("Kuzeyde kış yaklaşıyor.")).toBeInTheDocument();

    expect(screen.getByRole("heading", { name: "Benzer Diziler" })).toBeInTheDocument();
    expect(screen.getByText("Bu dizi için henüz inceleme yok.")).toBeInTheDocument();
  });
  it("formats episode and season fact counts with locale grouping", () => {
    const rows = buildSeriesFactRows(
      {
        ...detail(),
        series: { ...detail().series, numberOfSeasons: 12, numberOfEpisodes: 1100 },
      },
      null,
      null,
    );
    expect(rows[0]?.value).toBe("12 / 1.100");

    setActiveLocale("en", { persist: false });
    const englishRows = buildSeriesFactRows(
      {
        ...detail(),
        series: { ...detail().series, numberOfSeasons: 12, numberOfEpisodes: 1100 },
      },
      null,
      null,
    );
    expect(englishRows[0]?.value).toBe("12 / 1,100");
  });

  it.each([
    { label: "English UI", locale: "en" as const, fallback: true },
    { label: "translated metadata", locale: "tr" as const, fallback: false },
  ])("omits the fallback notice for $label", async ({ locale, fallback }) => {
    setActiveLocale(locale, { persist: false });
    server.use(
      http.get("*/api/serials/1399/detail", () => HttpResponse.json(detail(fallback))),
      http.get("*/api/serials/1399/seasons/1", () => HttpResponse.json(seasonDetailResponse)),
    );
    renderSeriesDetail();

    expect(
      await screen.findByRole("heading", { name: "Taht Oyunları" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });
});

describe("SeriesProgressPanel in Turkish", () => {
  it("labels statuses and actions in Turkish and fires status changes", async () => {
    const user = userEvent.setup();
    const onWatchStatusChange = vi.fn();
    render(
      <SeriesProgressPanel
        tracking={{
          watchedEpisodesCount: 3,
          watchedEpisodes: [1, 2, 3].map((episodeNumber) => ({ seasonNumber: 1, episodeNumber })),
          currentEpisode: { seasonNumber: 1, episodeNumber: 4, name: "Toprağa Giden" },
          ratingsCount: 0,
          likesCount: 0,
          reviewsCount: 0,
        }}
        numberOfEpisodes={10}
        watchStatus="watching"
        isStatusSaving={false}
        onWatchStatusChange={onWatchStatusChange}
      />,
    );

    expect(screen.getByText("İlerlemen")).toBeInTheDocument();
    expect(screen.getByText("Durum:")).toBeInTheDocument();
    expect(screen.getByText("İzleniyor")).toBeInTheDocument();
    expect(screen.getByText("3/10 bölüm · Sıradaki S01E04")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Duraklat" }));
    expect(onWatchStatusChange).toHaveBeenCalledWith("paused");
    expect(screen.getByRole("button", { name: "Bırak" })).toBeInTheDocument();
  });
});

describe("SeasonsHeading locale switching", () => {
  it("re-renders translated labels without a reload", () => {
    setActiveLocale("en", { persist: false });
    render(
      <SeasonsHeading
        watchedEpisodes={3}
        totalEpisodes={62}
        nextUp={{ seasonNumber: 1, episodeNumber: 4 }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Seasons" })).toBeInTheDocument();
    expect(screen.getByText("3/62 episodes · Next up S01E04")).toBeInTheDocument();

    act(() => {
      setActiveLocale("tr", { persist: false });
    });

    expect(screen.getByRole("heading", { name: "Sezonlar" })).toBeInTheDocument();
    expect(screen.getByText("3/62 bölüm · Sıradaki S01E04")).toBeInTheDocument();

    act(() => {
      setActiveLocale("en", { persist: false });
    });

    expect(screen.getByRole("heading", { name: "Seasons" })).toBeInTheDocument();
  });
});

describe("Episode rows in Turkish", () => {
  it("localizes overlooked dates and interaction labels", () => {
    const handlers = {
      onToggleWatched: vi.fn(),
      onToggleLiked: vi.fn(),
      onRatingChange: vi.fn(),
      onOpenReview: vi.fn(),
      onMarkWatchedThrough: vi.fn(),
    };
    const interactiveEpisode = {
      ...seasonDetailResponse.episodes[0],
      viewerInteraction: { watched: false, liked: false, rating: 7.5, hasReview: false },
    };
    render(<EpisodeRow episode={interactiveEpisode} showInteractions {...handlers} />);
    const row = screen.getByRole("article");
    expect(within(row).getByText(/17 Nis 2011/)).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: "Buraya kadar izlendi işaretle" })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: "Beğen" })).toBeInTheDocument();
    expect(within(row).getByRole("button", { name: "İncele" })).toBeInTheDocument();
  });
});
