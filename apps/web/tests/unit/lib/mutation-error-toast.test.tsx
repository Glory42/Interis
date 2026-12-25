import { afterEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { MutationCache, QueryClient, QueryClientProvider, useMutation } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../support/msw/server";
import { Toaster } from "@/components/ui/Toaster";
import { useUpdateFilmInteraction } from "@/features/interactions/hooks/useInteractions";
import { useCreateList } from "@/features/lists/hooks/useLists";
import { useLikeReview } from "@/features/reviews/hooks/useReviews";
import { useUpdateSeasonInteraction } from "@/features/tv/hooks/tv/use-season-episode-interactions";
import { showMutationErrorToast } from "@/lib/mutation-error-toast";
import { clearToasts, showToast, useToasts } from "@/lib/toast";
import { setActiveLocale } from "@/features/locale/locale-runtime";

const createTestQueryClient = (): QueryClient =>
  new QueryClient({
    mutationCache: new MutationCache({ onError: showMutationErrorToast }),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

const SeasonWatchedButton = () => {
  const mutation = useUpdateSeasonInteraction(1399);
  return (
    <button
      type="button"
      onClick={() => mutation.mutate({ seasonNumber: 1, input: { watched: true } })}
    >
      Mark watched
    </button>
  );
};

const FilmLikeButton = () => {
  const mutation = useUpdateFilmInteraction(550);
  return (
    <button type="button" onClick={() => mutation.mutate({ liked: true })}>
      Like film
    </button>
  );
};

const ReviewLikeButton = () => {
  const mutation = useLikeReview("review-1");
  return (
    <button type="button" onClick={() => mutation.mutate()}>
      Like review
    </button>
  );
};

const ListCreateButton = () => {
  const mutation = useCreateList("cinefan");
  return (
    <button
      type="button"
      onClick={() => mutation.mutate({ title: "New list", isPublic: true })}
    >
      Create list
    </button>
  );
};

const FailingWithoutMeta = () => {
  const mutation = useMutation({
    mutationFn: () => Promise.reject(new Error("boom")),
  });
  return (
    <button type="button" onClick={() => mutation.mutate()}>
      Fail quietly
    </button>
  );
};

const renderWithToaster = (ui: React.ReactNode) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      {ui}
      <Toaster />
    </QueryClientProvider>,
  );

const ToastCount = () => <span data-testid="count">{useToasts().length}</span>;

afterEach(() => {
  // Toasts live in a module-level store, so clear them between tests.
  act(() => clearToasts());
  vi.useRealTimers();
});

describe("mutation error toast", () => {
  it("tells the user why a season toggle was rolled back", async () => {
    const user = userEvent.setup();
    server.use(
      http.put("*/api/serials/1399/seasons/1/interaction", () =>
        HttpResponse.json(
          { error: { message: "Couldn't load this season's episodes right now. Please try again." } },
          { status: 503 },
        ),
      ),
    );
    renderWithToaster(<SeasonWatchedButton />);

    await user.click(screen.getByRole("button", { name: "Mark watched" }));

    const toast = await screen.findByRole("status");
    expect(toast.textContent).toContain("Couldn't update this season");
    expect(toast.textContent).toContain("Couldn't load this season's episodes right now.");
  });

  it("localizes the film interaction error toast in Turkish", async () => {
    const user = userEvent.setup();
    setActiveLocale("tr", { persist: false });
    server.use(
      http.put("*/api/interactions/550", () =>
        HttpResponse.json(
          { error: { message: "English server detail", code: "SERVER_ERROR" } },
          { status: 500 },
        ),
      ),
    );
    renderWithToaster(<FilmLikeButton />);

    await user.click(screen.getByRole("button", { name: "Like film" }));

    const toast = await screen.findByRole("status");
    expect(toast.textContent).toContain("Bu film güncellenemedi");
  });

  it("localizes review like and list create error toasts in Turkish", async () => {
    const user = userEvent.setup();
    setActiveLocale("tr", { persist: false });
    server.use(
      http.post("*/api/reviews/review-1/like", () =>
        HttpResponse.json(
          { error: { message: "English server detail", code: "SERVER_ERROR" } },
          { status: 500 },
        ),
      ),
      http.post("*/api/lists", () =>
        HttpResponse.json(
          { error: { message: "English server detail", code: "SERVER_ERROR" } },
          { status: 500 },
        ),
      ),
    );
    renderWithToaster(
      <>
        <ReviewLikeButton />
        <ListCreateButton />
      </>,
    );

    await user.click(screen.getByRole("button", { name: "Like review" }));
    const likeToast = await screen.findByRole("status");
    expect(likeToast.textContent).toContain("Bu inceleme beğenilemedi");
    act(() => clearToasts());

    await user.click(screen.getByRole("button", { name: "Create list" }));
    const createToast = await screen.findByRole("status");
    expect(createToast.textContent).toContain("Liste oluşturulamadı");
  });

  it("stays quiet for mutations that handle their own errors", async () => {
    const user = userEvent.setup();
    renderWithToaster(<FailingWithoutMeta />);

    await user.click(screen.getByRole("button", { name: "Fail quietly" }));

    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  });

  it("renders the localized Turkish error detail when locale is tr", async () => {
    const user = userEvent.setup();
    setActiveLocale("tr", { persist: false });
    server.use(
      http.put("*/api/serials/1399/seasons/1/interaction", () =>
        HttpResponse.json(
          {
            error: {
              message: "English server detail",
              code: "TOO_MANY_REQUESTS",
            },
          },
          { status: 429 },
        ),
      ),
    );
    renderWithToaster(<SeasonWatchedButton />);

    await user.click(screen.getByRole("button", { name: "Mark watched" }));

    const toast = await screen.findByRole("status");
    expect(toast.textContent).toContain("Bu sezon güncellenemedi");
    expect(toast.textContent).toContain(
      "Çok fazla istek gönderildi. Biraz bekleyip tekrar dene.",
    );
  });
});

describe("toast store", () => {
  it("replaces a repeated message instead of stacking it, and expires on its own", () => {
    vi.useFakeTimers();
    render(<ToastCount />);

    act(() => {
      showToast("Couldn't update this movie", "Unable to reach API server.");
      showToast("Couldn't update this movie", "Unable to reach API server.");
    });
    expect(screen.getByTestId("count").textContent).toBe("1");

    act(() => vi.advanceTimersByTime(6_000));
    expect(screen.getByTestId("count").textContent).toBe("0");
  });

  it("keeps at most three toasts, dropping the oldest", () => {
    render(<ToastCount />);

    act(() => {
      for (const n of [1, 2, 3, 4]) showToast(`Failure ${n}`);
    });
    expect(screen.getByTestId("count").textContent).toBe("3");
  });
});
