import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { ProfileReviewDetailHero } from "@/features/reviews/components/profile-review-detail/ProfileReviewDetailHero";
import { ProfileReviewSidebar } from "@/features/reviews/components/profile-review-detail/ProfileReviewSidebar";
import { ProfileReviewCommentsSection } from "@/features/reviews/components/profile-review-detail/ProfileReviewCommentsSection";
import { ProfileReviewDetailPage } from "@/features/reviews/components/ProfileReviewDetailPage";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import type { ReviewDetail } from "@/features/reviews/api";

const detail = (overrides: Partial<ReviewDetail> = {}): ReviewDetail => ({
  id: "r1",
  mediaType: "tv",
  content: "Dc character when someone is not happily married",
  containsSpoilers: false,
  createdAt: "2026-11-02T21:40:00",
  updatedAt: "2026-11-02T21:40:00",
  rating: 8,
  liked: true,
  log: { id: "entry-1", watchedDate: "2026-11-01", rating: 8, rewatch: true },
  author: { id: "u1", username: "glory42", displayUsername: null, avatarUrl: null },
  media: {
    tmdbId: 1396,
    title: "Clayface",
    posterPath: null,
    releaseYear: 2026,
    genres: [{ id: 18, name: "Drama" }],
    director: null,
    creator: "James Watkins",
    translationFallback: false,
  },
  engagement: { likeCount: 3, commentCount: 1, viewerHasLiked: false },
  ...overrides,
});

const movieDetail = detail({
  mediaType: "movie",
  log: null,
  media: {
    tmdbId: 1,
    title: "Clayface",
    posterPath: null,
    releaseYear: 2026,
    genres: [{ id: 18, name: "Drama" }],
    director: "James Watkins",
    creator: null,
    translationFallback: false,
  },
});

const signedInAs = (id: string, username: string) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me, { id, username });
  return queryClient;
};

describe("review detail components in Turkish", () => {
  it("localizes the hero slate, credits, dates, media link and badges", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <ProfileReviewDetailHero
        username="glory42"
        detail={movieDetail}
        displayAuthorName="glory42"
        authorAvatar={null}
      />,
    );

    expect(await screen.findByText("İnceleme · Film · 2026")).toBeInTheDocument();
    expect(screen.getByText("HF 45")).toBeInTheDocument();
    expect(screen.getByText("James Watkins tarafından yönetildi")).toBeInTheDocument();
    expect(screen.getByText("Drama")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clayface filminin sayfasını aç" })).toBeInTheDocument();
    expect(screen.getByText("2 Kas Pzt tarihinde inceledi")).toBeInTheDocument();
    expect(screen.getByText("Puan")).toBeInTheDocument();
    expect(screen.getByText("8/10")).toBeInTheDocument();
    expect(screen.getByText("Beğenildi")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İncelemeler" })).toBeInTheDocument();
  });

  it("localizes the TV hero and rewatch badge", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(
      <ProfileReviewDetailHero
        username="glory42"
        detail={detail()}
        displayAuthorName="glory42"
        authorAvatar={null}
      />,
    );

    expect(await screen.findByText("İnceleme · Dizi · 2026")).toBeInTheDocument();
    expect(screen.getByText("James Watkins tarafından oluşturuldu")).toBeInTheDocument();
    expect(screen.getByText("Tekrar izleme")).toBeInTheDocument();
    expect(screen.getByText("Beğenildi")).toBeInTheDocument();
    expect(screen.getByText(/tarihinde izlendi/)).toBeInTheDocument();
  });

  it("localizes the credits sidebar and counts", async () => {
    setActiveLocale("tr", { persist: false });
    renderWithProviders(<ProfileReviewSidebar detail={movieDetail} />);

    expect(await screen.findByRole("region", { name: "Künye" })).toBeInTheDocument();
    expect(screen.getByText("Künye")).toBeInTheDocument();
    expect(screen.getByText("İncelendiği tarih").closest("div")).toHaveTextContent("2 Kas Pzt");
    expect(screen.getByText("Puan").closest("div")).toHaveTextContent("8 / 10");
    expect(screen.getByText("Beğeniler").closest("div")).toHaveTextContent("3");
    expect(screen.getByText("Yorumlar").closest("div")).toHaveTextContent("1");
    expect(screen.getByRole("link", { name: "Filmin sayfasını aç →" })).toHaveAttribute("href", "/movies/1");
  });

  it("localizes the comments section chrome and keeps comment content untouched", async () => {
    setActiveLocale("tr", { persist: false });
    const onCommentDraftChange = vi.fn();
    const comments = [
      {
        id: "c1",
        userId: "u1",
        reviewId: "r1",
        content: "Kendi yorumum",
        createdAt: "2026-11-02T21:40:00",
        updatedAt: "2026-11-02T21:40:00",
        authorUsername: "glory42",
        authorDisplayUsername: null,
        authorAvatarUrl: null,
      },
      {
        id: "c2",
        userId: "u2",
        reviewId: "r1",
        content: "Başka bir yorum",
        createdAt: "2026-11-02T21:40:00",
        updatedAt: "2026-11-02T21:40:00",
        authorUsername: "ana",
        authorDisplayUsername: null,
        authorAvatarUrl: null,
      },
    ];
    renderWithProviders(
      <ProfileReviewCommentsSection
        detail={detail({ engagement: { likeCount: 3, commentCount: 2, viewerHasLiked: false } })}
        comments={comments}
        commentsPending={false}
        commentsError={false}
        commentDraft=""
        onCommentDraftChange={onCommentDraftChange}
        addCommentPending={false}
        addCommentError={false}
        onSubmitComment={() => {}}
      />,
      { queryClient: signedInAs("u1", "glory42") },
    );

    expect(await screen.findByText("Yorumlar")).toBeInTheDocument();
    expect(screen.getByText("toplam 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yorumu düzenle" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yorumu sil" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yorumu bildir" })).toBeInTheDocument();
    expect(screen.getByText("Kendi yorumum")).toBeInTheDocument();
    expect(screen.getByText("Başka bir yorum")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Bir yorum yaz…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Yorum gönder" })).toBeDisabled();
  });
});

describe("ProfileReviewDetailPage in Turkish", () => {
  it("loads the review and its comments in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/users/glory42/reviews/r1", () => HttpResponse.json(movieDetail)),
      http.get("*/api/reviews/r1/comments", () =>
        HttpResponse.json([
          {
            id: "c1",
            userId: "u1",
            reviewId: "r1",
            content: "Çok iyi",
            createdAt: "2026-11-02T21:40:00",
            updatedAt: "2026-11-02T21:40:00",
            authorUsername: "ana",
            authorDisplayUsername: null,
            authorAvatarUrl: null,
          },
        ]),
      ),
    );
    renderWithProviders(<ProfileReviewDetailPage username="glory42" reviewId="r1" />, {
      queryClient: signedInAs("u1", "glory42"),
    });

    expect(await screen.findByText("Çok iyi")).toBeInTheDocument();
    expect(screen.getByText("toplam 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "İncelemeyi düzenle" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "İncelemeyi sil" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Beğen/ })).toBeInTheDocument();
  });

  it("maps a delete review API error to a Turkish message", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/users/glory42/reviews/r1", () => HttpResponse.json(movieDetail)),
      http.get("*/api/reviews/r1/comments", () => HttpResponse.json([])),
      http.delete("*/api/reviews/r1", () =>
        HttpResponse.json(
          { error: { message: "English server detail", code: "SERVER_ERROR" } },
          { status: 500 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<ProfileReviewDetailPage username="glory42" reviewId="r1" />, {
      queryClient: signedInAs("u1", "glory42"),
    });

    await user.click(await screen.findByRole("button", { name: "İncelemeyi sil" }));
    expect(await screen.findByRole("dialog", { name: "Bu inceleme silinsin mi?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Sil" }));

    await waitFor(() =>
      expect(
        screen.getByText("Bizim tarafımızda bir şeyler ters gitti. Lütfen tekrar dene."),
      ).toBeInTheDocument(),
    );
  });
});
