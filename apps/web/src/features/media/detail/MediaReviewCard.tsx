import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { memo, useState, type MouseEvent, type ReactNode } from "react";
import { cssVariables } from "@/lib/css-variables";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import { formatRatingLabel } from "@/lib/rating";
import { useLikeReview, useUnlikeReview } from "@/features/reviews/hooks/useReviews";
import type { ReviewCardModuleStyles } from "@/features/media/types";
import { TickLoader } from "@/components/ui/tick-loader";
import { formatNumber } from "@/lib/format-locale";

export type MediaReview = {
  id: string;
  content: string;
  containsSpoilers: boolean;
  createdAt: string;
  rating: number | null;
  likeCount: number;
  viewerHasLiked: boolean;
  author: {
    username: string;
    displayUsername: string | null;
    avatarUrl: string | null;
  };
};

type MediaReviewCardProps = {
  review: MediaReview;
  moduleStyles: ReviewCardModuleStyles;
  formatRelativeTime: (value: string) => string;
  renderContextLabel?: () => ReactNode;
};

// Memoized because it's rendered in a .map() alongside sort-toggle / accordion
// state in the parent section - this skips re-rendering every card when only
// that unrelated local state changes.
export const MediaReviewCard = memo(function MediaReviewCard({
  review,
  moduleStyles,
  formatRelativeTime,
  renderContextLabel,
}: MediaReviewCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const authorName = review.author.displayUsername ?? review.author.username;
  const avatarUrl = review.author.avatarUrl;

  const likeReviewMutation = useLikeReview(review.id);
  const unlikeReviewMutation = useUnlikeReview(review.id);
  const isLikePending = likeReviewMutation.isPending || unlikeReviewMutation.isPending;

  // Local optimistic override — the detail query this card's data comes from
  // isn't patched by the review-like mutations (those only patch the feed and
  // review-detail caches), so reflect the toggle here directly.
  const [optimisticLike, setOptimisticLike] = useState<{
    liked: boolean;
    count: number;
  } | null>(null);

  const [isSpoilerRevealed, setIsSpoilerRevealed] = useState(false);

  const viewerHasLiked = optimisticLike?.liked ?? review.viewerHasLiked;
  const likeCount = optimisticLike?.count ?? review.likeCount;

  const handleRowClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("a, button, textarea, input")) {
      return;
    }

    void navigate({
      to: "/reviews/$username/$reviewId",
      params: { username: review.author.username, reviewId: review.id },
      viewTransition: true,
    });
  };

  const handleToggleLike = async () => {
    if (isLikePending) {
      return;
    }

    if (!user) {
      const redirectPath = `${window.location.pathname}${window.location.search}`;
      await navigate({ to: "/login", search: { redirect: redirectPath } });
      return;
    }

    if (viewerHasLiked) {
      setOptimisticLike({ liked: false, count: Math.max(likeCount - 1, 0) });
      await unlikeReviewMutation.mutateAsync();
    } else {
      setOptimisticLike({ liked: true, count: likeCount + 1 });
      await likeReviewMutation.mutateAsync();
    }
  };

  return (
    <article
      className="cursor-pointer rounded-xl border bg-[var(--row-bg)] p-4 transition-colors hover:bg-[var(--row-hover-bg)]"
      style={cssVariables({
        borderColor: moduleStyles.border,
        "--row-bg": moduleStyles.panel,
        "--row-hover-bg": moduleStyles.panelElevated,
      })}
      onClick={handleRowClick}
    >
      <div className="mb-3 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/profile/$username" params={{ username: review.author.username }} viewTransition>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={t("media.avatarAlt", { username: review.author.username })}
                className="h-9 w-9 rounded-full border object-cover"
                style={{ borderColor: moduleStyles.border }}
              />
            ) : (
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs"
                style={{
                  borderColor: moduleStyles.border,
                  color: moduleStyles.text,
                  background: moduleStyles.panelElevated,
                }}
              >
                {review.author.username.slice(0, 1).toUpperCase()}
              </span>
            )}
          </Link>

          <div>
            <Link
              to="/profile/$username"
              params={{ username: review.author.username }}
              className="user-text font-mono text-xs font-bold"
              style={{ color: moduleStyles.text }}
              viewTransition
            >
              {authorName}
            </Link>

            {renderContextLabel ? <div className="mt-0.5">{renderContextLabel()}</div> : null}

            <div className="mt-0.5 flex items-center gap-2">
              <RocketDisplay rating={review.rating} size="sm" />
              <span className="font-mono text-[10px]" style={{ color: moduleStyles.faint }}>
                {formatRatingLabel(review.rating) ?? t("mediaDetail.reviews.unrated")}
              </span>
              <span className="font-mono text-[10px]" style={{ color: moduleStyles.faint }}>
                {formatRelativeTime(review.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            void handleToggleLike();
          }}
          disabled={isLikePending}
          className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--like-color)] transition-colors hover:text-[var(--like-hover-color)] disabled:cursor-not-allowed disabled:opacity-60"
          style={cssVariables({
            "--like-color": viewerHasLiked ? moduleStyles.accent : moduleStyles.faint,
            "--like-hover-color": viewerHasLiked ? moduleStyles.faint : moduleStyles.text,
          })}
        >
          {isLikePending ? (
            <TickLoader />
          ) : (
            <Heart className={viewerHasLiked ? "h-3 w-3 fill-current" : "h-3 w-3"} />
          )}
          {formatNumber(likeCount)}
        </button>
      </div>

      {review.containsSpoilers && !isSpoilerRevealed ? (
        <button
          type="button"
          className="mb-2 inline-flex items-center gap-2 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] transition-colors"
          style={{
            borderColor: moduleStyles.accent,
            color: moduleStyles.accent,
            background: moduleStyles.badge,
          }}
          onClick={(event) => {
            event.stopPropagation();
            setIsSpoilerRevealed(true);
          }}
        >
          {t("mediaDetail.reviews.spoilersShow")}
        </button>
      ) : (
        <>
          {review.containsSpoilers ? (
            <p
              className="mb-2 inline-flex rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em]"
              style={{
                borderColor: moduleStyles.accent,
                color: moduleStyles.accent,
                background: moduleStyles.badge,
              }}
            >
              {t("media.spoilers")}
            </p>
          ) : null}

          <p className="user-text whitespace-pre-wrap text-sm leading-relaxed" style={{ color: moduleStyles.muted }}>
            {review.content}
          </p>
        </>
      )}
    </article>
  );
});
