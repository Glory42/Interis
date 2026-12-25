import { beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { SeasonReviewDialog } from "@/features/tv/components/series-detail/SeasonReviewDialog";
import type { MyTitleReview } from "@/features/reviews/api";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const review: MyTitleReview = {
  id: "review-7",
  content: "En iyi sezon",
  containsSpoilers: false,
  diaryEntryId: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  rating: null,
  rewatch: null,
  watchedDate: null,
};

const interaction = {
  watched: true,
  liked: false,
  rating: null,
  onWatchedChange: vi.fn(),
  onLikedChange: vi.fn(),
  onRatingChange: vi.fn(),
};

const renderDialog = (
  season: { seasonNumber: number; name: string; posterPath: string | null },
  target: { type: "season" } | { type: "episode"; episodeNumber: number; episodeName: string },
  editingReview: MyTitleReview | null,
) => {
  const onClose = vi.fn();
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <SeasonReviewDialog
        tmdbId={1399}
        season={season}
        target={target}
        editingReview={editingReview}
        interaction={interaction}
        onClose={onClose}
      />
    </QueryClientProvider>,
  );
  return { onClose, user: userEvent.setup() };
};

const submitForm = () => {
  const dialog = screen.getByRole("dialog");
  const form = dialog.querySelector("form");
  expect(form).not.toBeNull();
  if (form) fireEvent.submit(form);
};

beforeEach(() => {
  setActiveLocale("tr", { persist: false });
});

describe("SeasonReviewDialog in Turkish", () => {
  it("uses Turkish episode fallback title, placeholder and validation error", async () => {
    renderDialog(
      { seasonNumber: 2, name: "İkinci Sezon", posterPath: null },
      { type: "episode", episodeNumber: 5, episodeName: "" },
      null,
    );

    expect(
      screen.getByPlaceholderText("Bu bölüm hakkındaki düşüncelerini paylaş..."),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Bölüm 5").length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "İncelemeyi sil" })).not.toBeInTheDocument();

    submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Kaydetmeden önce lütfen bir inceleme yaz.",
    );
  });

  it("renders the localized API fallback episode name", () => {
    renderDialog(
      { seasonNumber: 2, name: "Sezon 2", posterPath: null },
      { type: "episode", episodeNumber: 5, episodeName: "Bölüm 5" },
      null,
    );

    expect(screen.getAllByText("Bölüm 5").length).toBeGreaterThan(0);
  });

  it("renders the localized API fallback season name", () => {
    renderDialog(
      { seasonNumber: 2, name: "Sezon 2", posterPath: null },
      { type: "season" },
      null,
    );

    expect(screen.getAllByText("Sezon 2").length).toBeGreaterThan(0);
  });

  it("uses Turkish season fallback title and shows a Turkish save error", async () => {
    server.use(
      http.post("*/api/serials/1399/seasons/2/review", () =>
        HttpResponse.json({ error: { message: "nope" } }, { status: 500 }),
      ),
    );
    renderDialog(
      { seasonNumber: 2, name: "", posterPath: null },
      { type: "season" },
      null,
    );

    expect(
      screen.getByPlaceholderText("Bu sezon hakkındaki düşüncelerini paylaş..."),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Sezon 2").length).toBeGreaterThan(0);
    fireEvent.change(
      screen.getByPlaceholderText("Bu sezon hakkındaki düşüncelerini paylaş..."),
      { target: { value: "Harika sezon" } },
    );

    submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "İnceleme kaydedilemedi. Lütfen tekrar dene.",
    );
  });

  it("shows a Turkish delete label and delete error", async () => {
    server.use(
      http.delete("*/api/serials/1399/seasons/2/review", () =>
        HttpResponse.json({ error: { message: "nope" } }, { status: 500 }),
      ),
    );
    const { onClose, user } = renderDialog(
      { seasonNumber: 2, name: "İkinci Sezon", posterPath: null },
      { type: "season" },
      review,
    );

    const deleteButton = screen.getByRole("button", { name: "İncelemeyi sil" });
    await user.click(deleteButton);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "İnceleme silinemedi. Lütfen tekrar dene.",
    );
    await waitFor(() => expect(onClose).not.toHaveBeenCalled());
    expect(screen.getByPlaceholderText("Bu sezon hakkındaki düşüncelerini paylaş...")).toHaveValue(
      "En iyi sezon",
    );
  });
});
