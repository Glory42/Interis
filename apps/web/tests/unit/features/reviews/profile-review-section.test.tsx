import { describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { ProfileReviewSection } from "@/features/reviews/components/profile-review-detail/ProfileReviewSection";
import type { ReviewDetail } from "@/features/reviews/api";

const detail: ReviewDetail = {
  id: "r1",
  mediaType: "movie",
  content: "A great film.",
  containsSpoilers: false,
  createdAt: "2026-11-02T21:40:00",
  updatedAt: "2026-11-02T21:40:00",
  rating: 8,
  liked: false,
  log: null,
  author: { id: "u1", username: "glory42", displayUsername: null, avatarUrl: null },
  media: {
    tmdbId: 1,
    title: "Clayface",
    posterPath: null,
    releaseYear: 2026,
    genres: [],
    director: "James Watkins",
    creator: null,
  },
  engagement: { likeCount: 3, commentCount: 1, viewerHasLiked: false },
};

describe("ProfileReviewSection", () => {
  it("copies the canonical review URL when share is clicked outside the review page", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    renderWithProviders(
      <ProfileReviewSection
        detail={detail}
        canReadSpoiler
        onRevealSpoiler={() => {}}
        likeBusy={false}
        onToggleLike={() => {}}
        showReportAction={false}
        onReport={() => {}}
      />,
      { routePath: "/feed", initialPath: "/feed" },
    );

    await user.click(await screen.findByRole("button", { name: "Share" }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/reviews/glory42/r1`),
    );
    expect(screen.getByRole("button", { name: "Link copied" })).toBeInTheDocument();
  });
});
