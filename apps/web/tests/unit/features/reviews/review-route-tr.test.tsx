import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../support/render/render-with-providers";
import { Route as ReviewRoute } from "@/routes/reviews/$username/$reviewId";
import { localizedReviewShareText } from "@/lib/localized-share-meta";
import { reviewShareText } from "@interis/core";
import { setActiveLocale } from "@/features/locale/locale-runtime";

type MetaEntry = Record<string, string>;
type HeadFn = (args: Record<string, unknown>) => { meta?: MetaEntry[] } | undefined;
type RouteLike = { options: { head?: unknown; errorComponent?: unknown } };

const loaderData = {
  id: "r1",
  mediaType: "movie",
  content: "A great film.",
  containsSpoilers: false,
  createdAt: "2026-11-02T21:40:00",
  updatedAt: "2026-11-02T21:40:00",
  rating: 8,
  liked: false,
  log: null,
  author: { id: "u1", username: "glory42", displayUsername: "Glory", avatarUrl: null },
  media: {
    tmdbId: 1,
    title: "Clayface",
    posterPath: null,
    releaseYear: 2026,
    genres: [],
    director: "James Watkins",
    creator: null,
    translationFallback: false,
  },
  engagement: { likeCount: 3, commentCount: 1, viewerHasLiked: false },
};

const headMeta = (
  route: RouteLike,
  args: Record<string, unknown> = {},
): MetaEntry[] => {
  const head = route.options.head as HeadFn | undefined;
  return head?.(args)?.meta ?? [];
};

const errorTitle = (route: RouteLike) => {
  const ErrorComponent = route.options.errorComponent as ComponentType<{
    error: Error;
    reset: () => void;
  }>;
  return renderWithProviders(<ErrorComponent error={new Error("boom")} reset={vi.fn()} />);
};

describe("review route head and error in Turkish", () => {
  it("localizes the share title and description for spoiler and plain reviews", () => {
    setActiveLocale("tr", { persist: false });
    expect(
      localizedReviewShareText({
        authorName: "Glory",
        mediaTitle: "Clayface",
        content: "A great film.",
        containsSpoilers: false,
      }),
    ).toEqual({
      title: "Glory adlı kullanıcının Clayface incelemesi",
      description: "A great film.",
    });

    const meta = headMeta(ReviewRoute, {
      loaderData: { ...loaderData, containsSpoilers: true },
    });
    expect(meta.find((entry) => typeof entry.title === "string")?.title).toBe(
      "Glory adlı kullanıcının Clayface incelemesi — Interis",
    );
    expect(meta.find((entry) => entry.name === "description")?.content).toBe(
      "Clayface için spoiler içerir. Interis'te okuyun.",
    );
    expect(meta.find((entry) => entry.property === "og:image")?.content).toMatch(
      /\/api\/public\/og\/review\/r1\.jpg\?v=[0-9a-z]+&locale=tr$/,
    );
  });

  it("keeps the English share text matching the core helper", () => {
    setActiveLocale("en", { persist: false });
    const input = {
      authorName: "Glory",
      mediaTitle: "Clayface",
      content: "A great film.",
      containsSpoilers: false,
    };
    expect(localizedReviewShareText(input)).toEqual(reviewShareText(input));
  });

  it("renders the localized route error boundary title", async () => {
    setActiveLocale("tr", { persist: false });
    errorTitle(ReviewRoute);

    expect(await screen.findByRole("heading", { name: "İnceleme kullanılamıyor" })).toBeInTheDocument();
  });
});
