import { Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, Heart, Layers } from "lucide-react";
import { DuotoneBackdrop } from "@/components/film/DuotoneBackdrop";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { toIsoWeek } from "@interis/core";
import type { ReviewDetail } from "@/features/reviews/api";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { formatWatchedLabel } from "@/features/media/detail/watched-label";
import { cssVariables } from "@/lib/css-variables";
import { cn } from "@/lib/utils";

type ProfileReviewDetailHeroProps = {
  username: string;
  detail: ReviewDetail;
  displayAuthorName: string;
  authorAvatar: string | null;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Opening credit for a review: compact duotone banner, poster + title,
// compact score block and the reviewer / watch-log line below it.
export const ProfileReviewDetailHero = ({ username, detail, displayAuthorName, authorAvatar }: ProfileReviewDetailHeroProps) => {
  const isTv = detail.mediaType === "tv";
  const reviewed = new Date(detail.createdAt);
  const hasDate = !Number.isNaN(reviewed.getTime());
  const credit = isTv
    ? detail.media.creator && `Created by ${detail.media.creator}`
    : detail.media.director && `Directed by ${detail.media.director}`;
  const slate = ["Review", isTv ? "TV" : "Film", detail.media.releaseYear ? String(detail.media.releaseYear) : null]
    .filter(Boolean)
    .join(" · ");
  const mediaTo = isTv ? "/serials/$tmdbId" : "/movies/$tmdbId";
  const watched = detail.log ? formatWatchedLabel(detail.log.watchedDate) : null;
  const genres = detail.media.genres
    .slice(0, 3)
    .map((genre) => genre.name)
    .join(" · ");
  const hasMeta = Boolean(detail.liked || detail.log?.rewatch || watched);
  const showPanel = detail.rating !== null || hasMeta;

  return (
    <section
      className="mx-auto w-full max-w-6xl px-4 pt-6"
      style={cssVariables({ "--review-accent": isTv ? "var(--module-serial)" : "var(--module-movie)" })}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <Link
          to="/profile/$username/reviews"
          params={{ username }}
          className="mono-meta inline-flex items-center gap-1.5 uppercase text-muted-foreground hover:text-foreground"
          viewTransition
        >
          <ArrowLeft aria-hidden className="size-3" />
          Reviews
        </Link>
        <div className="mono-meta flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase text-muted-foreground">
          <span>{slate}</span>
          {hasDate ? <span>{`WK ${toIsoWeek(reviewed)}`}</span> : null}
        </div>
      </div>

      <article className="relative overflow-hidden rounded-[3px] border border-[color:var(--line)] bg-card">
        <div aria-hidden className="absolute inset-0">
          <DuotoneBackdrop tone={isTv ? "series" : "film"} fade={false}>
            <img src={getPosterUrl(detail.media.posterPath)} alt="" className="size-full object-cover object-[center_32%]" />
          </DuotoneBackdrop>
        </div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10" />

        <div className="relative z-10 grid grid-cols-[76px_minmax(0,1fr)] items-end gap-x-4 gap-y-3 px-4 pt-20 pb-4 sm:grid-cols-[170px_minmax(0,1fr)_auto] sm:gap-7 sm:px-7 sm:pt-[132px] sm:pb-7">
          <Link
            to={mediaTo}
            params={{ tmdbId: String(detail.media.tmdbId) }}
            aria-label={`Open the ${isTv ? "series" : "film"} page for ${detail.media.title}`}
            className="row-span-2 block self-end overflow-hidden rounded-[2px] border border-[color:var(--line-strong)] shadow-[0_22px_42px_-22px_color-mix(in_srgb,var(--background)_90%,transparent)] transition-transform hover:-translate-y-0.5 sm:row-span-1"
            viewTransition
          >
            <img src={getPosterUrl(detail.media.posterPath)} alt="" className="aspect-2/3 w-full object-cover" />
          </Link>

          <div className="min-w-0 self-end">
            <p className="mono-meta flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase text-foreground/85">
              <span style={{ color: "var(--review-accent)" }}>{isTv ? "TV" : "Film"}</span>
              {genres ? (
                <>
                  <span aria-hidden className="text-foreground/35">·</span>
                  <span>{genres}</span>
                </>
              ) : null}
            </p>
            <h1 className="display-1 mt-2.5 text-[34px] leading-[0.97] tracking-[-0.025em] text-foreground sm:mt-3 sm:text-[60px]">
              {detail.media.title}
              {detail.media.releaseYear ? (
                <span className="ml-2 font-sans text-[0.3em] font-normal tracking-normal text-foreground/65">({detail.media.releaseYear})</span>
              ) : null}
            </h1>
            {credit ? <p className="mt-2 text-[11.5px] text-foreground/75 sm:mt-2.5 sm:text-[13px]">{credit}</p> : null}
          </div>

          {showPanel ? (
            <div className="col-start-2 flex flex-col gap-2.5 self-end rounded-[3px] border border-[color:var(--line-strong)] bg-background/80 px-3 py-2.5 backdrop-blur-md sm:col-start-auto sm:min-w-[204px] sm:max-w-[252px] sm:px-4 sm:py-3.5">
              {detail.rating !== null ? (
                <>
                  <p className="mono-meta text-[9px] uppercase text-foreground/60">Rating</p>
                  <div className="flex flex-col gap-2 sm:gap-2.5">
                    <RocketDisplay rating={detail.rating} size="md" />
                    <span className="font-display text-[28px] leading-none font-bold tracking-[-0.02em]" style={{ color: "var(--review-accent)" }}>
                      {`${detail.rating}/10`}
                    </span>
                  </div>
                </>
              ) : null}

              {hasMeta ? (
                <div className={cn("flex flex-wrap items-center gap-1.5", detail.rating !== null && "border-t border-[color:var(--line)] pt-2.5")}>
                  {detail.liked ? (
                    <span className="inline-flex items-center gap-1 rounded-[2px] border border-[color:var(--line-strong)] bg-foreground/5 px-1.5 py-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.06em] text-foreground/85">
                      <Heart aria-hidden className="size-3 fill-[color:var(--like)] text-[color:var(--like)]" />
                      Liked
                    </span>
                  ) : null}
                  {detail.log?.rewatch ? (
                    <span className="inline-flex items-center gap-1 rounded-[2px] border border-[color:var(--line-strong)] bg-foreground/5 px-1.5 py-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.06em] text-foreground/85">
                      <Layers aria-hidden className="size-3" style={{ color: "var(--review-accent)" }} />
                      Rewatch
                    </span>
                  ) : null}
                  {watched ? (
                    <span className="inline-flex items-center gap-1 rounded-[2px] border border-[color:var(--line-strong)] bg-foreground/5 px-1.5 py-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.06em] text-foreground/85">
                      <CalendarDays aria-hidden className="size-3" style={{ color: "var(--review-accent)" }} />
                      {watched}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </article>

      <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-2">
        <UserAvatar
          avatarUrl={authorAvatar}
          username={detail.author.username}
          initial={detail.author.username.slice(0, 1).toUpperCase()}
          className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[color:var(--line)] bg-[color:color-mix(in_srgb,var(--surface)_50%,transparent)] text-primary"
        />
        <Link
          to="/profile/$username"
          params={{ username: detail.author.username }}
          className="user-text min-w-0 text-sm font-semibold text-foreground hover:underline"
          viewTransition
        >
          {displayAuthorName}
        </Link>
        <span className="font-mono text-[10px] text-muted-foreground">{`@${detail.author.username}`}</span>
        {hasDate ? (
          <>
            <span aria-hidden className="text-muted-foreground">·</span>
            <span className="body-s text-muted-foreground">{`reviewed it ${WEEKDAYS[reviewed.getDay()]} ${MONTHS[reviewed.getMonth()]} ${reviewed.getDate()}`}</span>
          </>
        ) : null}
      </div>
    </section>
  );
};
