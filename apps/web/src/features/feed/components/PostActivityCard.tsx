import { memo, useState, type MouseEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  CommentButton,
  EditButton,
  EngagementActionBar,
  LikeButton,
  ReportButton,
} from "@/features/feed/components/EngagementActionBar";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { FeedCardHeader } from "@/features/feed/components/FeedCardHeader";
import { FeedFilmPreviewCard } from "@/features/feed/components/FeedFilmPreviewCard";
import { PostActivityDialog } from "@/features/feed/components/PostActivityDialog";
import {
  feedChannelMeta,
  inferFeedChannel,
  truncateQuote,
} from "@/features/feed/components/feed-row.utils";
import type { FeedItem } from "@/features/feed/types";
import { useLikePost, useUnlikePost } from "@/features/posts/hooks/usePosts";
import { ReportContentDialog } from "@/components/reports/ReportContentDialog";

type PostActivityCardProps = {
  item: FeedItem;
};

export const PostActivityCard = memo(function PostActivityCard({ item }: PostActivityCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const actorName = item.actor.displayUsername ?? item.actor.username;
  const actorAvatar = item.actor.avatarUrl ?? null;
  const actorInitial = item.actor.username.slice(0, 1).toUpperCase();
  const channel = inferFeedChannel(item);
  const channelColor = channel ? feedChannelMeta[channel].color : "var(--module-neutral)";
  const postId = item.post?.id ?? item.metadata.postId ?? null;

  // "post" is the actor's own new post — no verb needed, no quoted
  // original. "commented_post"/"liked_post" are activity *about* someone's
  // post, so they get an explicit verb and a quoted snippet of the
  // original post instead of silently re-showing it as if it were new.
  const isCommentOnPost = item.kind === "commented_post";
  const isLikeOnPost = item.kind === "liked_post";
  const verb = isCommentOnPost
    ? t("feed.postCard.commentedOnPost")
    : isLikeOnPost
      ? t("feed.postCard.likedPost")
      : null;
  const primaryText = isCommentOnPost
    ? item.metadata.excerpt || t("feed.postCard.commentFallback")
    : isLikeOnPost
      ? null
      : (item.post?.content ?? item.metadata.excerpt ?? t("feed.postCard.postFallback"));
  const quotedOriginal = verb ? (item.post?.content ?? null) : null;
  const isOwnPost = item.kind === "post" && Boolean(user && user.id === item.actor.id);

  const likePostMutation = useLikePost(postId ?? "");
  const unlikePostMutation = useUnlikePost(postId ?? "");
  const isLikePending = likePostMutation.isPending || unlikePostMutation.isPending;

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<"view" | "edit">("view");
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);

  const to = item.movie
    ? item.movie.mediaType === "tv"
      ? "/serials/$tmdbId"
      : "/movies/$tmdbId"
    : null;

  const openDialog = (mode: "view" | "edit") => {
    setDialogMode(mode);
    setIsDialogOpen(true);
  };

  const viewerHasLiked = item.engagement.viewerHasLiked === true;

  const handleToggleLike = async () => {
    if (!postId || isLikePending) {
      return;
    }

    if (!user) {
      const redirectPath = `${window.location.pathname}${window.location.search}`;
      await navigate({ to: "/login", search: { redirect: redirectPath } });
      return;
    }

    if (viewerHasLiked) {
      await unlikePostMutation.mutateAsync();
      return;
    }

    await likePostMutation.mutateAsync();
  };

  const handleRowClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("button, a, textarea, input")) {
      return;
    }

    openDialog("view");
  };

  const handleReport = async () => {
    if (!user) {
      const redirectPath = `${window.location.pathname}${window.location.search}`;
      await navigate({ to: "/login", search: { redirect: redirectPath } });
      return;
    }

    setIsReportDialogOpen(true);
  };

  return (
    <>
      <article
        className="surface-card group flex cursor-pointer gap-3 p-4"
        onClick={handleRowClick}
      >
        <UserAvatar
          avatarUrl={actorAvatar}
          username={item.actor.username}
          initial={actorInitial}
          className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden text-sm font-bold text-foreground"
          style={{ background: "linear-gradient(135deg, var(--primary), var(--accent))" }}
        />

        <div className="min-w-0 flex-1">
          <FeedCardHeader
            username={item.actor.username}
            displayName={actorName}
            createdAt={item.createdAt}
          />

          {verb ? (
            <p className="mt-0.5 text-[15px] leading-snug text-foreground/90">{verb}</p>
          ) : null}

          {primaryText ? (
            <p className="user-text mt-0.5 w-full whitespace-pre-wrap text-[15px] leading-snug text-foreground/90 transition-colors group-hover:text-foreground">
              {primaryText}
            </p>
          ) : null}

          {quotedOriginal ? (
            <div className="mt-2 border-l-2 border-border/50 pl-3">
              <p className="user-text text-xs leading-relaxed text-muted-foreground">
                "{truncateQuote(quotedOriginal, 140)}"
              </p>
            </div>
          ) : null}

          {to && item.movie ? (
            <FeedFilmPreviewCard
              to={to}
              tmdbId={item.movie.tmdbId}
              title={item.movie.title}
              releaseYear={item.movie.releaseYear}
              posterPath={item.movie.posterPath}
              accentColor={channelColor}
            />
          ) : null}

          <EngagementActionBar className="mt-2.5">
            <LikeButton
              count={item.engagement.likeCount}
              isLiked={viewerHasLiked}
              isPending={isLikePending}
              onToggle={() => {
                void handleToggleLike();
              }}
            />

            <CommentButton
              count={item.engagement.commentCount}
              onClick={() => {
                openDialog("view");
              }}
            />

            {isOwnPost ? (
              <EditButton
                onClick={() => {
                  openDialog("edit");
                }}
              />
            ) : null}

            {!isOwnPost && postId ? (
              <ReportButton
                onClick={() => {
                  void handleReport();
                }}
              />
            ) : null}
          </EngagementActionBar>
        </div>
      </article>

      {isDialogOpen ? (
        <PostActivityDialog
          item={item}
          isOpen={isDialogOpen}
          mode={dialogMode}
          onClose={() => {
            setIsDialogOpen(false);
            setDialogMode("view");
          }}
        />
      ) : null}

      {postId ? (
        <ReportContentDialog
          isOpen={isReportDialogOpen}
          onClose={() => setIsReportDialogOpen(false)}
          targetType="post"
          targetId={postId}
        />
      ) : null}
    </>
  );
});
