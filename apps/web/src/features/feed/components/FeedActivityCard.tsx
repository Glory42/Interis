import { memo } from "react";
import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { FeedCardHeader } from "@/features/feed/components/FeedCardHeader";
import { FeedFilmPreviewCard } from "@/features/feed/components/FeedFilmPreviewCard";
import { FeedListPreviewCard } from "@/features/feed/components/FeedListPreviewCard";
import { PostActivityCard } from "@/features/feed/components/PostActivityCard";
import { ReviewActivityCard } from "@/features/feed/components/ReviewActivityCard";
import {
  feedChannelMeta,
  inferFeedChannel,
  toSeasonEpisodeLabel,
} from "@/features/feed/components/feed-row.utils";
import type { FeedItem } from "@/features/feed/types";

type FeedActivityCardProps = {
  item: FeedItem;
};

const AttachedMediaCard = ({ item }: { item: FeedItem }) => {
  const { t } = useTranslation();

  if (item.kind === "created_list") {
    const list = item.list;
    if (list) {
      return (
        <div className="mt-3 border-t border-[color:var(--line)] pt-1">
          <FeedListPreviewCard
            list={list}
            username={item.actor.username}
            className="py-2"
          />
        </div>
      );
    }

    if (item.metadata.listId) {
      return (
        <Link
          to="/profile/$username/lists/$listId"
          params={{ username: item.actor.username, listId: item.metadata.listId }}
          className="mt-2 inline-flex max-w-full items-center rounded-lg border border-border/50 px-3 py-2.5 transition-colors hover:bg-secondary/15 sm:max-w-xs"
          viewTransition
        >
          <span className="min-w-0 truncate text-sm font-semibold text-foreground">
            {item.metadata.listTitle ?? t("feed.activityCard.listFallback")}
          </span>
        </Link>
      );
    }
  }

  if (!item.movie) {
    return null;
  }

  const channel = inferFeedChannel(item);
  const accentColor = channel ? feedChannelMeta[channel].color : "var(--module-neutral)";
  const to = item.movie.mediaType === "tv" ? "/serials/$tmdbId" : "/movies/$tmdbId";

  return (
    <FeedFilmPreviewCard
      to={to}
      tmdbId={item.movie.tmdbId}
      title={item.movie.title}
      releaseYear={item.movie.releaseYear}
      posterPath={item.movie.posterPath}
      accentColor={accentColor}
    />
  );
};

export const FeedActivityCard = memo(function FeedActivityCard({ item }: FeedActivityCardProps) {
  const { t } = useTranslation();

  if (item.kind === "post" || item.kind === "liked_post" || item.kind === "commented_post") {
    return <PostActivityCard item={item} />;
  }

  if (
    item.kind === "review" ||
    item.kind === "liked_review" ||
    item.kind === "commented" ||
    (item.kind === "diary_entry" && item.review)
  ) {
    return <ReviewActivityCard item={item} />;
  }

  // Tier C: a Twitter-shaped timeline entry — avatar, name + time header, a
  // plain verb line, an optional attached-media card. No like/comment here —
  // those are reserved for posts and reviews, the only kinds that carry
  // actual authored content.
  const actorName = item.actor.displayUsername ?? item.actor.username;
  const actorInitial = item.actor.username.slice(0, 1).toUpperCase();
  const actorAvatar = item.actor.avatarUrl ?? null;
  const seLabel = toSeasonEpisodeLabel(item);
  let timelineVerb: string;
  switch (item.kind) {
    case "diary_entry":
      timelineVerb = t("feed.activityCard.loggedWatch");
      break;
    case "liked_movie":
      if (seLabel && item.metadata.rating !== null) {
        timelineVerb = t("feed.activityCard.rated", { label: seLabel });
      } else {
        timelineVerb = seLabel
          ? t("feed.activityCard.likedEpisode", { label: seLabel })
          : t("feed.activityCard.likedTitle");
      }
      break;
    case "watchlisted_movie":
      timelineVerb = t("feed.activityCard.watchlisted");
      break;
    case "followed_user":
      timelineVerb = item.metadata.targetUsername
        ? t("feed.activityCard.followedUser", { username: item.metadata.targetUsername })
        : t("feed.activityCard.followedSomeone");
      break;
    case "created_list":
      timelineVerb = t("feed.activityCard.createdList");
      break;
    case "liked_comment":
      timelineVerb = t("feed.activityCard.likedComment");
      break;
    default:
      timelineVerb = t("feed.activityCard.default");
  }

  return (
    <article className="surface-card flex gap-3 p-4">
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

        <p className="mt-0.5 text-[15px] leading-snug text-foreground/90">
          {timelineVerb}
        </p>

        <AttachedMediaCard item={item} />
      </div>
    </article>
  );
});
