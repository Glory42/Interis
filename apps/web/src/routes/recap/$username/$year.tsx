import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useIsOwnProfile } from "@/features/profile/hooks/useProfile";
import { getInterisWrap } from "@/features/interis-wrap/api";
import { interisWrapKeys } from "@/features/interis-wrap/hooks/useInterisWrap";
import { buildStory } from "@/features/interis-wrap/story/build-story";
import { StoryPlayer } from "@/features/interis-wrap/story/story-player";
import { StorySlideRenderer } from "@/features/interis-wrap/story/story-slide-renderer";
import { storyCardUrl } from "@/features/interis-wrap/story/story-share";
import { recapPath } from "@/features/interis-wrap/interis-wrap-model";
import { ShareModal } from "@/components/share/ShareModal";
import { usePrefetchStoryCard } from "@/features/interis-wrap/hooks/usePrefetchStoryCard";
import { useWrapShareThemes } from "@/features/interis-wrap/hooks/useWrapShareThemes";
import type { StoryActions, StorySlide } from "@/features/interis-wrap/story/story.types";
import { parseInterisWrapYearParam } from "@interis/core";
import { localizedRecapShareText } from "@/lib/localized-share-meta";
import { shareCardUrl, shareHeadMeta } from "@/lib/share-meta";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import { RouteErrorBoundary } from "@/lib/router/RouteErrorBoundary";

export const Route = createFileRoute("/recap/$username/$year")({
  validateSearch: (search: Record<string, unknown>): { slide?: string } => ({
    slide: typeof search.slide === "string" ? search.slide : undefined,
  }),
  loader: async ({ context, params }) => {
    const year = parseInterisWrapYearParam(params.year);
    if (year === null) return null;
    return context.queryClient
      .fetchQuery({
        queryKey: interisWrapKeys.detail(params.username, year),
        queryFn: ({ signal }) => getInterisWrap(params.username, year, { signal }),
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
    <RouteErrorBoundary {...props} titleKey="interisWrap.routeError.recap" />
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
  const [isShareOpen, setIsShareOpen] = useState(false);
  const { imageThemes, defaultImageThemeId } = useWrapShareThemes(
    review?.persona?.id ?? null,
  );
  usePrefetchStoryCard(
    review?.user.username ?? username,
    reviewYear,
    defaultImageThemeId,
    Boolean(review),
  );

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
    // Skip history updates if a CTA has already navigated away from the story.
    if (!window.location.pathname.startsWith("/recap/")) return;
    const url = new URL(window.location.href);
    // Keep a plain /recap/:user/:year link clean on first paint; only mark
    // the card once the viewer has moved off the cover.
    if (next.id === "cover" && !url.searchParams.has("slide")) return;
    url.searchParams.set("slide", next.id);
    window.history.replaceState(window.history.state, "", url);
  }, []);

  const handleExit = useCallback(() => {
    void navigate({ to: "/profile/$username/stats", params: { username } });
  }, [navigate, username]);

  const handleShare = useCallback(() => {
    setIsShareOpen(true);
  }, []);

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
      <p className="body-s text-muted-foreground">{t("interisWrap.page.unavailable")}</p>
    );
  }

  const shareUrl =
    typeof window === "undefined"
      ? ""
      : new URL(recapPath(review.user.username, review.year), window.location.origin).toString();
  const shareTitle = t("interisWrap.recapStoryTitle", {
    name: review.user.displayName,
    year: review.year,
  });

  return (
    <>
      <StoryPlayer
        slides={slides}
        year={review.year}
        personaId={review.persona?.id ?? null}
        initialSlideId={slide}
        onSlideChange={handleSlideChange}
        onShare={handleShare}
        onExit={handleExit}
        renderSlide={renderSlide}
      />
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        url={shareUrl}
        title={shareTitle}
        text={t("interisWrapStory.share.text")}
        imageFileName={`interis-${review.year}-wrap.jpg`}
        imageThemes={imageThemes}
        defaultImageThemeId={defaultImageThemeId}
        imageUrlForTheme={(themeId) =>
          storyCardUrl(review.user.username, review.year, themeId)
        }
      />
    </>
  );
}
