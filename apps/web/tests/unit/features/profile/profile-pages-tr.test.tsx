import { beforeEach, describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { ProfileDiaryPage } from "@/features/profile/pages/ProfileDiaryPage";
import { ProfileLikedPage } from "@/features/profile/pages/ProfileLikedPage";
import { ProfileReviewsPage } from "@/features/profile/pages/ProfileReviewsPage";
import type { UserReview } from "@/features/profile/api";

const diaryItem = (id: string, title: string, mediaType: "movie" | "tv") => ({
  id,
  mediaType,
  watchedDate: "2026-04-05",
  rating: null,
  rewatch: false,
  liked: false,
  createdAt: "2026-04-05T10:00:00.000Z",
  updatedAt: "2026-04-05T10:00:00.000Z",
  media: { tmdbId: Number(id), title, posterPath: null, releaseYear: 2020 },
  review: null,
  tags: [],
});

const likedItem = (tmdbId: number, title: string, mediaType: "movie" | "tv") => ({
  tmdbId,
  title,
  posterPath: null,
  releaseYear: 2020,
  runtime: null,
  genres: null,
  mediaType,
  lastInteractionAt: "2026-02-01T12:00:00.000Z",
});

const review: UserReview = {
  id: "r1",
  content: "Loud and lovely.",
  containsSpoilers: false,
  rating: 8,
  createdAt: "2026-11-02T21:40:00",
  updatedAt: "2026-11-02T21:40:00",
  tmdbId: 1,
  title: "Clayface",
  posterPath: null,
  releaseYear: 2026,
  mediaType: "movie",
};

const signedInAs = (username: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, { id: "user_1", username });
  return queryClient;
};

describe("profile diary page in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("localizes the sentence, months, milestones and filter", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("*/api/users/cinephile/diary", () =>
        HttpResponse.json([diaryItem("1", "Film Log", "movie"), diaryItem("2", "Show Log", "tv")]),
      ),
    );
    const { container } = renderWithProviders(<ProfileDiaryPage username="cinephile" />);

    expect(await screen.findAllByText("Film Log")).not.toHaveLength(0);
    expect(screen.getAllByText("Show Log")).not.toHaveLength(0);
    expect(container).toHaveTextContent("Tüm 2 kayıt gösteriliyor · film ve dizi.");
    expect(screen.getByRole("region", { name: "NİSAN 2026" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Günlük kilometre taşları" })).toBeInTheDocument();
    expect(screen.getByText("Çift gösterim")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Günlüğü medya türüne göre filtrele" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Diziler" }));

    expect(await screen.findAllByText("Show Log")).not.toHaveLength(0);
    expect(screen.queryByText("Film Log")).not.toBeInTheDocument();
    expect(container).toHaveTextContent("1 kayıt gösteriliyor · dizi.");
  });

  it("shows a localized owner empty state", async () => {
    server.use(http.get("*/api/users/cinephile/diary", () => HttpResponse.json([])));
    renderWithProviders(<ProfileDiaryPage username="cinephile" />, {
      queryClient: signedInAs("cinephile"),
    });
    expect(await screen.findByRole("link", { name: "✎ İzleme kaydı ekle" })).toHaveAttribute(
      "href",
      "/movies",
    );
    expect(screen.getByText("Favorilerin, günlüğün ve istatistiklerin kaydettiklerinle oluşur.")).toBeInTheDocument();
    expect(screen.queryByText("cinephile henüz bir şey kaydetmedi.")).not.toBeInTheDocument();
  });
});

describe("profile liked page in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("localizes counts, filters, tabs and empty states", async () => {
    const user = userEvent.setup();
    const types: (string | null)[] = [];
    server.use(
      http.get("*/api/users/cinephile/likes", ({ request }) => {
        const type = new URL(request.url).searchParams.get("type");
        types.push(type);
        const counts = { movie: 90, tv: 4 };
        return HttpResponse.json(
          type === "movie"
            ? { items: [likedItem(1, "Loved Film", "movie")], total: 90, counts }
            : { items: [likedItem(2, "Loved Show", "tv")], total: 94, counts },
        );
      }),
      http.get("*/api/users/cinephile/liked-reviews", () => HttpResponse.json([])),
      http.get("*/api/users/cinephile/liked-lists", () => HttpResponse.json([])),
    );

    const { container } = renderWithProviders(<ProfileLikedPage username="cinephile" />);

    expect(await screen.findByText("Loved Show")).toBeInTheDocument();
    expect(container).toHaveTextContent("94 beğenilen başlık · film ve dizi.");
    await user.click(screen.getByRole("button", { name: /film ve dizi/ }));
    await user.click(screen.getByRole("menuitemradio", { name: "Filmler · 90" }));

    expect(await screen.findByText("Loved Film")).toBeInTheDocument();
    expect(types).toEqual(["all", "movie"]);

    await user.click(screen.getByRole("button", { name: "başlık" }));
    await user.click(screen.getByRole("menuitemradio", { name: "İncelemeler" }));
    expect(await screen.findByText("Henüz beğenilen inceleme yok.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "inceleme" }));
    await user.click(screen.getByRole("menuitemradio", { name: "Listeler" }));
    expect(await screen.findByText("Henüz beğenilen liste yok.")).toBeInTheDocument();
  });
});

describe("profile reviews page in Turkish", () => {
  beforeEach(() => {
    setActiveLocale("tr", { persist: false });
  });

  it("localizes the count sentence, section, filter and review row", async () => {
    server.use(http.get("*/api/users/cinephile/reviews", () => HttpResponse.json([review])));
    const { container } = renderWithProviders(<ProfileReviewsPage username="cinephile" />);

    expect(await screen.findByRole("region", { name: "İncelemeler" })).toBeInTheDocument();
    expect(container).toHaveTextContent("Tüm 1 inceleme gösteriliyor · film ve dizi.");
    expect(screen.getByText("Film · 2 Kas Pzt incelendi · HF 45")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "İncelemeleri medya türüne göre filtrele" }),
    ).toBeInTheDocument();
  });

  it("shows the localized owner empty state", async () => {
    server.use(http.get("*/api/users/cinephile/reviews", () => HttpResponse.json([])));
    renderWithProviders(<ProfileReviewsPage username="cinephile" />, {
      queryClient: signedInAs("cinephile"),
    });
    expect(await screen.findByRole("link", { name: "İnceleyecek bir şey bul →" })).toHaveAttribute(
      "href",
      "/movies",
    );
    expect(screen.queryByText("Henüz inceleme yok.")).not.toBeInTheDocument();
  });
});
