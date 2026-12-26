import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import { PostActivityCard } from "@/features/feed/components/PostActivityCard";
import { PostActivityDialog } from "@/features/feed/components/PostActivityDialog";
import type { FeedItem } from "@/features/feed/types";

const metadata = {
  action: null,
  excerpt: null,
  targetUsername: null,
  rating: null,
  rewatch: null,
  containsSpoilers: null,
  reviewId: null,
  commentId: null,
  movieId: null,
  postId: "p1",
  postMediaId: null,
  postMediaType: null,
};

const actor = { id: "actor", username: "walt", displayUsername: null, avatarUrl: null };

const postItem = (overrides: Partial<FeedItem> = {}): FeedItem => ({
  id: "act-1",
  type: "post",
  kind: "commented_post",
  createdAt: "2026-11-02T10:00:00.000Z",
  actor,
  movie: null,
  post: { id: "p1", content: "Original post text", mediaId: null, mediaType: null },
  review: null,
  metadata: { ...metadata, excerpt: "Yorum metni" },
  engagement: { likeCount: 2, commentCount: 1, viewerHasLiked: false },
  ...overrides,
});

const postDetail = {
  id: "p1",
  userId: "actor",
  content: "Original post text",
  mediaId: null,
  mediaType: null,
  createdAt: "2026-11-02T10:00:00.000Z",
  updatedAt: "2026-11-02T10:00:00.000Z",
  likeCount: 2,
};

const ownComment = {
  id: "c1",
  userId: "user_1",
  postId: "p1",
  content: "Harika gönderi",
  createdAt: "2026-11-02T10:05:00.000Z",
  updatedAt: "2026-11-02T10:05:00.000Z",
};

const signedIn = (): QueryClient => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(authKeys.me, { id: "user_1", username: "cinefan" });
  return queryClient;
};

describe("Post activity in Turkish", () => {
  it("localizes the post card verb while keeping the post text", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    renderWithProviders(<PostActivityCard item={postItem()} />, {
      queryClient: signedIn(),
    });

    expect(await screen.findByText("Bir gönderiye yorum yaptı")).toBeInTheDocument();
    expect(screen.getByText("Yorum metni")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Bildir" }));
    expect(await screen.findByText("Gönderiyi bildir")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Spam" })).toBeChecked();
    expect(screen.getByPlaceholderText("Ek ayrıntılar (isteğe bağlı)")).toBeInTheDocument();
  });

  it("renders the post dialog, comments and delete confirm in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    server.use(
      http.get("*/api/posts/p1", () => HttpResponse.json(postDetail)),
      http.get("*/api/posts/p1/comments", () =>
        HttpResponse.json([
          { comment: ownComment, authorUsername: "cinefan", authorDisplayUsername: null, authorAvatarUrl: null },
        ]),
      ),
    );
    renderWithProviders(
      <PostActivityDialog item={postItem()} isOpen mode="view" onClose={() => {}} />,
      { queryClient: signedIn() },
    );

    expect(await screen.findByText("GÖNDERİ KONUSU")).toBeInTheDocument();
    expect(screen.getByText("Ağ gönderisi")).toBeInTheDocument();
    expect(screen.getAllByText("Original post text").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Gönderi penceresini kapat" })).toBeInTheDocument();
    expect(await screen.findByText("Harika gönderi")).toBeInTheDocument();
    expect(screen.getByText("Yorumlar")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("bir yorum yaz...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "yorum yap" })).toBeInTheDocument();

    await user.click(await screen.findByRole("button", { name: "Yorumu sil" }));
    expect(await screen.findByText("Bu yorum silinsin mi?")).toBeInTheDocument();
    expect(screen.getByText("Bu işlem geri alınamaz.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sil" })).toBeInTheDocument();
  });

  it("localizes comment submission errors with an API error code", async () => {
    setActiveLocale("tr", { persist: false });
    const user = userEvent.setup();
    server.use(
      http.get("*/api/posts/p1", () => HttpResponse.json(postDetail)),
      http.get("*/api/posts/p1/comments", () => HttpResponse.json([])),
      http.post("*/api/posts/p1/comments", () =>
        HttpResponse.json({ error: { message: "English detail", code: "SERVER_ERROR" } }, { status: 500 }),
      ),
    );
    renderWithProviders(
      <PostActivityDialog item={postItem()} isOpen mode="view" onClose={() => {}} />,
      { queryClient: signedIn() },
    );

    const box = await screen.findByPlaceholderText("bir yorum yaz...");
    await user.type(box, "Merhaba");
    await user.click(screen.getByRole("button", { name: "yorum yap" }));
    expect(
      await screen.findByText("Bizim tarafımızda bir şeyler ters gitti. Lütfen tekrar dene."),
    ).toBeInTheDocument();
  });
});
