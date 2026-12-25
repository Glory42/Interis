import { useCallback, useEffect, useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useIsOwnProfile } from "@/features/profile/hooks/useProfile";
import { getYearReview } from "@/features/year-review/api";
import { yearReviewKeys } from "@/features/year-review/hooks/useYearReview";
import { buildStory } from "@/features/year-review/story/build-story";
import { StoryPlayer } from "@/features/year-review/story/story-player";
import { StorySlideRenderer } from "@/features/year-review/story/story-slide-renderer";
import { shareStoryCard } from "@/features/year-review/story/story-share";
import type { StoryActions, StorySlide } from "@/features/year-review/story/story.types";
import { parseYearReviewYearParam } from "@interis/core";
import { localizedRecapShareText } from "@/lib/localized-share-meta";
import { shareCardUrl, shareHeadMeta } from "@/lib/share-meta";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/recap/$username/$year")({
  validateSearch: (search: Record<string, unknown>): { slide?: string } => ({
    slide: typeof search.slide === "string" ? search.slide : undefined,
  }),
  loader: async ({ context, params }) => {
    const year = parseYearReviewYearParam(params.year);
    if (year === null) return null;
    return context.queryClient
      .fetchQuery({
        queryKey: yearReviewKeys.detail(params.username, year),
        queryFn: ({ signal }) => getYearReview(params.username, year, { signal }),
      })
      .catch(() => null);
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    return {
      meta: shareHeadMeta(localizedRecapShareText(loaderData), {
        image: shareCardUrl("recap", `${loaderData.user.username}/${params.year}`),
        ogType: "website",
      }),
    };
  },
  component: RecapStoryRoute,
  errorComponent: (props) => (
    <RouteErrorBoundary {...props} titleKey="yearReview.routeError.recap" />
  ),
});

function RecapStoryRoute() {
  const { t } = useTranslation();
  const { username, year } = Route.useParams();
  const { slide } = Route.useSearch();
  const review = Route.useLoaderData();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isOwner = useIsOwnProfile(username);
  const isLoggedIn = Boolean(user);
  const reviewYear = review?.year ?? Number(year);
  const slides = useMemo(() => (review ? buildStory(review) : []), [review]);

  // The cover gives the story a quiet beat before Begin; use it to warm the
  // backdrops and posters the data cards need, so they do not pop in mid-show.
  useEffect(() => {
    if (!review || typeof Image === "undefined") return;
    const urls = [
      tmdbImageUrl(review.topFilm?.backdropPath, "w780"),
      ...review.posterPaths.map((path) => tmdbImageUrl(path, "w185")),
    ];
    for (const url of urls) {
      if (!url) continue;
      const image = new Image();
      image.src = url;
    }
  }, [review]);

  // Keep the deep link fresh without a router navigation on every card; a
  // pending slide navigation can otherwise land after Escape and bounce back.
  const handleSlideChange = useCallback((next: StorySlide) => {
    const url = new URL(window.location.href);
    url.searchParams.set("slide", next.id);
    window.history.replaceState(window.history.state, "", url);
  }, []);

  const handleExit = useCallback(() => {
    void navigate({ to: "/profile/$username/stats", params: { username } });
  }, [navigate, username]);

  const handleShare = useCallback(async () => {
    if (!review) return;
    await shareStoryCard({
      username: review.user.username,
      year: review.year,
      title: t("yearReview.recapStoryTitle", {
        name: review.user.displayName,
        year: review.year,
      }),
    });
  }, [review, t]);

  const renderSlide = useCallback(
    (next: StorySlide, actions: StoryActions) => (
      <StorySlideRenderer
        slide={next}
        actions={actions}
        username={username}
        year={reviewYear}
        isOwner={isOwner}
        isLoggedIn={isLoggedIn}
        ambientBackdropPath={review?.topFilm?.backdropPath ?? null}
        posterPaths={review?.posterPaths ?? []}
      />
    ),
    [isLoggedIn, isOwner, review, reviewYear, username],
  );

  if (!review) {
    return (
      <p className="body-s text-muted-foreground">{t("yearReview.page.unavailable")}</p>
    );
  }

  return (
    <StoryPlayer
      slides={slides}
      year={review.year}
      initialSlideId={slide}
      onSlideChange={handleSlideChange}
      onShare={() => void handleShare()}
      onExit={handleExit}
      renderSlide={renderSlide}
    />
  );
}
