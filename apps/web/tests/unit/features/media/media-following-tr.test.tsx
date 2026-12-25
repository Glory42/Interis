import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { server } from "../../../support/msw/server";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { authKeys } from "@/features/auth/hooks/useAuth";
import { setActiveLocale } from "@/features/locale/locale-runtime";
import type { MediaFollowingResponse } from "@/features/media/following/api";
import { MediaFollowingPanel } from "@/features/media/following/components/MediaFollowingPanel";

const person = (
  username: string,
  overrides: Partial<MediaFollowingResponse["people"][number]> = {},
) => ({
  username,
  displayUsername: null,
  avatarUrl: null,
  liked: false,
  watched: true,
  watchStatus: null,
  rating: null,
  watchedDate: null,
  reviewId: null,
  ...overrides,
});

const signedInClient = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  queryClient.setQueryData(authKeys.me, { id: "user-1", username: "cinefan" });
  return queryClient;
};

describe("MediaFollowingPanel in Turkish", () => {
  it("localizes the summary, average label, statuses, dates and review link", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/movies/550/following", () =>
        HttpResponse.json({
          summary: { count: 2, ratedCount: 2, reviewCount: 1, averageRating: 7.25 },
          people: [
            person("ana", {
              avatarUrl: "/avatars/ana.jpg",
              rating: 8,
              liked: true,
              watchedDate: "2026-03-01",
              reviewId: "r-1",
            }),
            person("bo", { rating: 6.5 }),
          ],
          limit: 50,
        }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<MediaFollowingPanel kind="film" tmdbId={550} />, {
      queryClient: signedInClient(),
    });

    const toggle = await screen.findByRole("button", {
      name: /Takip ettiğin 2 kişi bunu izledi/,
    });
    expect(screen.getByText("ort.")).toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("img", { name: "ana avatarı" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "ana profili" })).toBeInTheDocument();
    expect(screen.getByText("İzledi · 1 Mar 2026")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "İnceleme" })).toHaveAttribute(
      "href",
      "/reviews/ana/r-1",
    );
  });

  it("uses the series watch-status wording in Turkish", async () => {
    setActiveLocale("tr", { persist: false });
    server.use(
      http.get("*/api/serials/550/following", () =>
        HttpResponse.json({
          summary: { count: 1, ratedCount: 0, reviewCount: 0, averageRating: null },
          people: [person("cy", { watched: false, watchStatus: "watching" })],
          limit: 50,
        }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<MediaFollowingPanel kind="tv" tmdbId={550} />, {
      queryClient: signedInClient(),
    });

    await user.click(
      await screen.findByRole("button", { name: /Takip ettiğin 1 kişi bunu izliyor/ }),
    );
    expect(screen.getByText("İzliyor")).toBeInTheDocument();
  });
});
