import { memo, useState, type MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { TriangleAlert } from "lucide-react";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import {
  CommentButton,
  EditButton,
  EngagementActionBar,
  LikeButton,
} from "@/features/feed/components/EngagementActionBar";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { FeedCardHeader } from "@/features/feed/components/FeedCardHeader";
import { ReviewEditDialog } from "@/components/reviews/ReviewEditDialog";
import { ReviewActivityDialog } from "@/features/feed/components/ReviewActivityDialog";
import { toSeasonEpisodeLabel, truncateQuote } from "@/features/feed/components/feed-row.utils";
import type { FeedItem } from "@/features/feed/types";
import { useReviewActivityCard } from "./review-activity-card/useReviewActivityCard";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { formatRatingLabel } from "@/lib/rating";

type ReviewActivityCardProps = {
  item: FeedItem;
};

const AVATAR_GRADIENT = "linear-gradient(135deg, var(--primary), var(--accent))";

const NEEDS_OF_PREPOSITION_KINDS: FeedItem["kind"][] = ["liked_review", "commented"];

export const ReviewActivityCard = memo(function ReviewActivityCard({
  item,
}: ReviewActivityCardProps) {
  const { t } = useTranslation();
  const {
    user,
    actorName,
    actorAvatar,
    actorInitial,
    createdAt,
    reviewContent,
    reviewContainsSpoilers,
    movie,
    rating,
    isSpoilerRevealed,
    commentCount,
    likeCount,
    viewerHasLiked,
    isLikePending,
    hasReviewId,
    reviewOwnerUsername,
    openReview,
    revealSpoilers,
    toggleLike,
  } = useReviewActivityCard(item);

  const seLabel = toSeasonEpisodeLabel(item);
  const ratingLabel = formatRatingLabel(rating, { withSuffix: false });
  const reviewId = item.review?.id ?? item.metadata.reviewId ?? null;
  let verbPrefix: string;
  switch (item.kind) {
    case "review":
      verbPrefix = t("feed.reviewCard.verbs.reviewed");
      break;
    case "diary_entry":
      verbPrefix = t("feed.reviewCard.verbs.logged");
      break;
    case "liked_review":
      verbPrefix = item.metadata.targetUsername
        ? t("feed.reviewCard.verbs.likedTarget", { username: item.metadata.targetUsername })
        : t("feed.reviewCard.verbs.liked");
      break;
    case "commented":
      verbPrefix = item.metadata.targetUsername
        ? t("feed.reviewCard.verbs.commentedTarget", { username: item.metadata.targetUsername })
        : t("feed.reviewCard.verbs.commented");
      break;
    default:
      verbPrefix = t("feed.reviewCard.verbs.default");
  }
  const fallbackBody =
    item.kind === "commented"
      ? t("feed.reviewCard.fallbackCommented")
      : item.kind === "liked_review"
        ? t("feed.reviewCard.fallbackLiked")
        : t("feed.reviewCard.fallbackReview");
  const needsOf = NEEDS_OF_PREPOSITION_KINDS.includes(item.kind);
  const showRating = item.kind === "review" || item.kind === "diary_entry";
  const isOwnReview = Boolean(showRating && user && reviewId && user.id === item.actor.id);
  const showPoster = showRating && movie?.posterPath;
  const quotedOriginal = item.kind === "commented" ? item.review?.content : null;

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isCommentDialogOpen, setIsCommentDialogOpen] = useState(false);

  const handleRowClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("button, a, textarea, input")) {
      return;
    }

    void openReview();
  };

  return (
    <>
      <article
        className="surface-card group flex cursor-pointer gap-3 p-5"
        onClick={handleRowClick}
      >
        <UserAvatar
          avatarUrl={actorAvatar}
          username={item.actor.username}
          initial={actorInitial}
          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden text-base font-bold text-foreground"
          style={{ background: AVATAR_GRADIENT }}
        />

        <div className="min-w-0 flex-1">
          <FeedCardHeader
            username={item.actor.username}
            displayName={actorName}
            createdAt={createdAt}
          />

          <p className="mt-0.5 text-[15px] leading-snug text-foreground/90">
            {verbPrefix}
            {movie ? (
              <>
                {needsOf ? (
                  <>
                    {" "}
                    {t("feed.reviewCard.of")}{" "}
                  </>
                ) : (
                  " "
                )}
                <Link
                  to={movie.mediaType === "tv" ? "/serials/$tmdbId" : "/movies/$tmdbId"}
                  params={{ tmdbId: String(movie.tmdbId) }}
                  className="font-bold text-foreground hover:text-primary"
                  style={{ fontFamily: "var(--theme-display-font)" }}
                  viewTransition
                >
                  {movie.title}
                </Link>
              </>
            ) : null}
            {seLabel ? <span className="text-muted-foreground"> · {seLabel}</span> : null}
            {item.metadata.rewatch ? (
              <span className="text-muted-foreground"> · {t("feed.reviewCard.rewatch")}</span>
            ) : null}
          </p>

          {showRating && rating !== null && ratingLabel !== null ? (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm font-bold text-foreground">
                {ratingLabel}
                <span className="text-xs font-normal text-muted-foreground">/10</span>
              </span>
              <RocketDisplay rating={rating} size="sm" />
            </div>
          ) : null}

          {reviewContainsSpoilers && !isSpoilerRevealed ? (
            <button
              type="button"
              className="mt-2 inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/15"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                revealSpoilers();
              }}
            >
              <TriangleAlert className="h-3.5 w-3.5" />
              {t("feed.reviewCard.revealSpoilers")}
            </button>
          ) : (
            <p className="user-text mt-2 line-clamp-4 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/90 transition-colors group-hover:text-foreground">
              {reviewContent || fallbackBody}
            </p>
          )}

          {quotedOriginal ? (
            <div className="mt-2 border-l-2 border-border/50 pl-3">
              <p className="user-text text-xs leading-relaxed text-muted-foreground">
                {item.metadata.targetUsername ? (
                  <>
                    <span className="font-semibold text-foreground/80">
                      @{item.metadata.targetUsername}
                    </span>
                    {movie ? (
                      <>
                        {" "}
                        {t("feed.reviewCard.quotedOn")}{" "}
                        <span className="font-medium text-foreground/80">{movie.title}</span>
                      </>
                    ) : null}
                    {" — "}
                  </>
                ) : null}
                "{truncateQuote(quotedOriginal, 140)}"
              </p>
            </div>
          ) : null}

          {showPoster && movie?.posterPath ? (
            <img
              src={getPosterUrl(movie.posterPath)}
              alt={t("feed.reviewCard.posterAlt", { title: movie.title })}
              loading="lazy"
              className="mt-3 h-32 w-[88px] rounded-lg object-cover"
            />
          ) : null}

          {showRating ? (
            <EngagementActionBar className="mt-3">
              <CommentButton
                count={commentCount}
                disabled={!hasReviewId}
                onClick={() => {
                  setIsCommentDialogOpen(true);
                }}
              />
              <LikeButton
                count={likeCount}
                isLiked={viewerHasLiked}
                isPending={isLikePending}
                disabled={!hasReviewId}
                onToggle={() => {
                  void toggleLike();
                }}
              />

              {isOwnReview && reviewId ? (
                <EditButton
                  onClick={() => {
                    setIsEditDialogOpen(true);
                  }}
                />
              ) : null}
            </EngagementActionBar>
          ) : null}
        </div>
      </article>

      {isEditDialogOpen && reviewId ? (
        <ReviewEditDialog
          isOpen={isEditDialogOpen}
          onClose={() => {
            setIsEditDialogOpen(false);
          }}
          reviewId={reviewId}
          initialContent={reviewContent}
          containsSpoilers={reviewContainsSpoilers}
        />
      ) : null}

      {isCommentDialogOpen && reviewId ? (
        <ReviewActivityDialog
          reviewId={reviewId}
          reviewOwnerUsername={reviewOwnerUsername}
          isOpen={isCommentDialogOpen}
          onClose={() => {
            setIsCommentDialogOpen(false);
          }}
        />
      ) : null}
    </>
  );
});
