import type { MouseEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import { episodesSummary, titleRoute, verbFor } from "@/features/feed/components/feed-days";
import { EpisodeList } from "@/features/feed/components/FeedFoldedRows";
import type { FeedItem, FeedRow, FeedTitleGroup } from "@/features/feed/types";
import type { TranslationKey } from "@/features/locale/i18n";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { isCardBackgroundClick } from "@/lib/card-click";
import { formatNumber } from "@/lib/format-locale";
import { LikeMark } from "@/components/ui/LikeMark";

type ListsRow = Extract<FeedRow, { kind: "lists" }>;
type EpisodesRow = Extract<FeedRow, { kind: "episodes" }>;

const ACTIVITY_LINE_KEYS: Partial<Record<FeedItem["kind"], TranslationKey>> = {
  watchlisted_movie: "feed.compact.activity.watchlistedMovie",
  created_list: "feed.compact.activity.createdList",
  followed_user: "feed.compact.activity.followedUser",
  post: "feed.compact.activity.post",
  liked_review: "feed.compact.activity.likedReview",
  commented: "feed.compact.activity.commentedReview",
};

// Compact profile-overview rows, one per Feed Row kind; FeedRowView is the
// single switch across kind + variant.
export const CompactTitleRow = ({ group }: { group: FeedTitleGroup }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isTv = group.movie.mediaType === "tv";
  const { review } = group;
  // A row with a review opens it from anywhere on the row.
  const openReview = (event: MouseEvent<HTMLElement>) => {
    if (!review || !isCardBackgroundClick(event)) return;
    void navigate({
      to: "/reviews/$username/$reviewId",
      params: { username: group.actor.username, reviewId: review.id },
      viewTransition: true,
    });
  };
  return (
    <div onClick={openReview} className={`flex items-start gap-3 ${review ? "cursor-pointer" : ""}`}>
      <img src={getPosterUrl(group.movie.posterPath)} alt="" className="aspect-2/3 w-9 shrink-0 rounded-[2px] object-cover" loading="lazy" />
      <div className="min-w-0">
        <p className={`kicker ${isTv ? "text-[color:var(--series)]" : "text-[color:var(--film)]"}`}>
          {`${isTv ? t("feed.kinds.series") : t("feed.kinds.film")} · ${verbFor(group)}`}
        </p>
        <p className="flex flex-wrap items-center gap-x-2">
          <Link to={titleRoute(group.movie.mediaType)} params={{ tmdbId: String(group.movie.tmdbId) }} className="display-4 text-foreground hover:underline">
            {group.movie.title}
            {group.movie.releaseYear ? <span className="mono-meta ml-1.5 font-normal text-muted-foreground">{group.movie.releaseYear}</span> : null}
          </Link>
          {group.rating !== null ? <RocketDisplay rating={group.rating} size="sm" /> : null}
          {group.liked ? <LikeMark /> : null}
          {group.review ? <span aria-label={t("feed.compact.reviewedAria")} className="text-primary">✎</span> : null}
        </p>
        {group.review && !group.review.containsSpoilers ? (
          <Link
            to="/reviews/$username/$reviewId"
            params={{ username: group.actor.username, reviewId: group.review.id }}
            className="user-text tagline mt-0.5 line-clamp-2 whitespace-pre-wrap text-foreground hover:underline hover:decoration-[color:var(--line-strong)]"
            viewTransition
          >
            {`“${group.review.content}”`}
          </Link>
        ) : null}
      </div>
    </div>
  );
};

export const CompactEpisodesRow = ({ row }: { row: EpisodesRow }) => {
  const { t } = useTranslation();
  return (
    <div className="flex items-start gap-3">
      <img src={getPosterUrl(row.movie.posterPath)} alt="" className="aspect-2/3 w-9 shrink-0 rounded-[2px] object-cover" loading="lazy" />
      <div className="min-w-0">
        <p className="kicker text-[color:var(--series)]">{`${t("feed.kinds.series")} · ${episodesSummary(row.groups)}`}</p>
        <Link to="/serials/$tmdbId" params={{ tmdbId: String(row.movie.tmdbId) }} className="display-4 text-foreground hover:underline">
          {row.movie.title}
        </Link>
        <EpisodeList groups={row.groups} />
      </div>
    </div>
  );
};

export const CompactListsRow = ({ row }: { row: ListsRow }) => {
  const { t } = useTranslation();
  return (
    <p className="body-s text-muted-foreground">
      {t(row.lists.length === 1 ? "feed.compact.createdListsOne" : "feed.compact.createdListsMany", {
        formattedCount: formatNumber(row.lists.length),
      })}
      {row.lists.map((list, index) => (
        <span key={list.id}>
          <Link
            to="/profile/$username/lists/$listId"
            params={{ username: row.actor.username, listId: list.id }}
            className="font-semibold text-foreground hover:underline"
          >
            {list.title}
          </Link>
          {index < row.lists.length - 1 ? ", " : null}
        </span>
      ))}
    </p>
  );
};

export const CompactActivityRow = ({ item }: { item: FeedItem }) => {
  const { t } = useTranslation();
  const lineKey = ACTIVITY_LINE_KEYS[item.kind] ?? "feed.compact.activity.default";
  return (
    <p className="body-s flex flex-wrap items-baseline gap-x-2 text-muted-foreground">
      <span>{t(lineKey)}</span>
      {item.movie ? (
        <Link to={titleRoute(item.movie.mediaType)} params={{ tmdbId: String(item.movie.tmdbId) }} className="font-semibold text-foreground hover:underline">
          {item.movie.title}
        </Link>
      ) : item.metadata.listId && item.list ? (
        <Link
          to="/profile/$username/lists/$listId"
          params={{ username: item.actor.username, listId: item.metadata.listId }}
          className="font-semibold text-foreground hover:underline"
        >
          {item.list.title}
        </Link>
      ) : item.metadata.listTitle ? (
        <span className="user-text text-foreground">{item.metadata.listTitle}</span>
      ) : item.metadata.targetUsername ? (
        <span className="text-foreground">{`@${item.metadata.targetUsername}`}</span>
      ) : null}
    </p>
  );
};
