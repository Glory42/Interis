import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { FilmDetailPage } from "@/features/films/components/FilmDetailPage";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const person = {
  tmdbPersonId: 1,
  slug: "david-fincher",
  name: "David Fincher",
  profilePath: null,
  knownForDepartment: "Directing",
  routeRole: "director" as const,
  character: null,
  job: "Director",
  department: "Directing",
};

const review = {
  id: "review-1",
  content: "İlk kural: buradan bahsetme.",
  containsSpoilers: true,
  createdAt: "2026-11-01T12:00:00.000Z",
  updatedAt: "2026-11-01T12:00:00.000Z",
  watchedDate: null,
  rating: null,
  likeCount: 3,
  viewerHasLiked: false,
  author: {
    id: "user-1",
    username: "cinefan",
    displayUsername: "cinefan",
    avatarUrl: null,
  },
};

const detailResponse = {
  movie: {
    id: 1,
    tmdbId: 550,
    title: "Dövüş Kulübü",
    originalTitle: "Fight Club",
    posterPath: "/poster.jpg",
    backdropPath: null,
    releaseDate: "1999-10-15",
    releaseYear: 1999,
    director: "David Fincher",
    directors: [person],
    cast: [],
    runtime: 139,
    overview: null,
    tagline: null,
    genres: [{ id: 18, name: "Dram" }],
    languageCode: "en",
    productionCountries: ["US"],
    budget: 63000000,
    revenue: 1000000000,
    globalRating: 7.4,
    globalRatingVoteCount: 100,
    translationFallback: true,
  },
  logsCount: 1234,
  reviewCount: 1,
  userRating: null,
  reviewsSort: "popular",
  reviews: [review],
  reviewsPage: 1,
  reviewsLimit: 10,
  reviewsHasMore: false,
  ratingBreakdown: {
    totalRatedReviews: 1,
    averageRating: 8.46,
    buckets: [{ ratingValue: 8, count: 3, percentage: 60 }],
  },
  similar: [
    {
      tmdbId: 680,
      title: "Ucuz Roman",
      posterPath: null,
      releaseYear: 1994,
      translationFallback: true,
    },
  ],
};

const signedOutClient = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(authKeys.me, null);
  return queryClient;
};

describe("FilmDetailPage in Turkish", () => {
  it("renders localized film detail, numbers, credits and review chrome", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/movies/550/detail", () => HttpResponse.json(detailResponse)),
      http.get("*/api/movies/550/watch-providers", () =>
        HttpResponse.json({
          region: "US",
          link: null,
          flatrate: [],
          free: [],
          ads: [],
          rent: [],
          buy: [],
          availableRegions: [],
        }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<FilmDetailPage tmdbId={550} />, { queryClient: signedOutClient() });

    expect(await screen.findByRole("heading", { level: 1, name: "Dövüş Kulübü" })).toBeInTheDocument();
    expect(screen.getByRole("note")).toHaveTextContent(
      "Bu başlık için henüz Türkçe çeviri yok — İngilizce gösteriliyor.",
    );
    expect(screen.getByText("Interis · Film · 1999")).toBeInTheDocument();
    expect(screen.getByText("İngilizce · US")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Filmler" })).toHaveAttribute("href", "/movies");

    expect(screen.getByText("Yönetmen")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "David Fincher" })).toBeInTheDocument();
    expect(screen.getByText("Bu başlık için özet bulunmuyor.")).toBeInTheDocument();

    const scoreLine = screen.getByRole("list", { name: "Bir bakışta" });
    expect(scoreLine).toHaveTextContent("8,5");
    expect(scoreLine).toHaveTextContent("Interis · 1.234 kayıt");
    expect(scoreLine).toHaveTextContent("7,4");
    expect(scoreLine).toHaveTextContent("2 sa 19 dk");
    expect(scoreLine).toHaveTextContent("Süre");
    expect(scoreLine).toHaveTextContent("Dram");

    expect(screen.getByText("Künye")).toBeInTheDocument();
    expect(screen.getByText("Bütçe / Gişe")).toBeInTheDocument();
    expect(screen.getByText(/\$63/)).toBeInTheDocument();
    expect(screen.getByText("Puan Dağılımı")).toBeInTheDocument();
    expect(screen.getByTitle("8/10 · %60")).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 2, name: "İncelemeler" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Popüler" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yeni" })).toBeInTheDocument();
    expect(screen.getByText("Puanlanmadı")).toBeInTheDocument();
    expect(screen.queryByText("İlk kural: buradan bahsetme.")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Spoiler · göster" }));
    expect(screen.getByText("Spoiler")).toBeInTheDocument();
    expect(screen.getByText("İlk kural: buradan bahsetme.")).toBeInTheDocument();

    expect(screen.getByRole("heading", { level: 2, name: "Benzer Filmler" })).toBeInTheDocument();
    expect(screen.getByText("Ucuz Roman")).toBeInTheDocument();

    expect(screen.getByText("Bu filmi takip et")).toBeInTheDocument();
    expect(screen.getByText("Kaydetmek, puanlamak ve incelemek için giriş yap.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Giriş yap" })).toHaveAttribute("href", "/login");
  });

  it.each([
    { label: "English UI", locale: "en" as const, fallback: true },
    { label: "translated metadata", locale: "tr" as const, fallback: false },
  ])("omits the fallback notice for $label", async ({ locale, fallback }) => {
    setActiveLocale(locale, { persist: false });
    server.use(
      http.get("*/api/movies/550/detail", () =>
        HttpResponse.json({
          ...detailResponse,
          movie: { ...detailResponse.movie, translationFallback: fallback },
        }),
      ),
      http.get("*/api/movies/550/watch-providers", () =>
        HttpResponse.json({
          region: "US",
          link: null,
          flatrate: [],
          free: [],
          ads: [],
          rent: [],
          buy: [],
          availableRegions: [],
        }),
      ),
    );
    renderWithProviders(<FilmDetailPage tmdbId={550} />, { queryClient: signedOutClient() });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Dövüş Kulübü" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });
});
