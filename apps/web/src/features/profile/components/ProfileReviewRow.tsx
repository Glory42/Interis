import { memo, useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "@tanstack/react-router";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import { toIsoWeek } from "@interis/core";
import type { UserReview } from "@/features/profile/api";
import { formatWeekdayMonthDay } from "@/lib/time";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { isCardBackgroundClick } from "@/lib/card-click";
import { formatNumber } from "@/lib/format-locale";

// One review in a hairline row: dated kicker, title and rockets, then the review as a serif quote.
export const ProfileReviewRow = memo(function ProfileReviewRow({ review, username }: { review: UserReview; username: string }) {
  const { t } = useTranslation();
  const [isRevealed, setIsRevealed] = useState(false);
  const to = review.mediaType === "tv" ? "/serials/$tmdbId" : "/movies/$tmdbId";
  const isTv = review.mediaType === "tv";
  const navigate = useNavigate();
  const kind = isTv ? t("profile.mediaKinds.series") : t("profile.mediaKinds.film");
  const date = new Date(review.createdAt);
  const weekdayMonthDay = formatWeekdayMonthDay(date);
  const kicker =
    weekdayMonthDay === null
      ? t("profile.reviewRow.kickerNoDate", { kind })
      : t("profile.reviewRow.kicker", {
          kind,
          date: weekdayMonthDay,
          week: formatNumber(toIsoWeek(date), { useGrouping: false }),
        });

  // The whole row opens the review.
  const openReview = (event: MouseEvent<HTMLElement>) => {
    if (!isCardBackgroundClick(event)) return;
    void navigate({ to: "/reviews/$username/$reviewId", params: { username, reviewId: review.id }, viewTransition: true });
  };

  return (
    <article
      onClick={openReview}
      className="flex cursor-pointer items-start gap-3.5 border-b border-[color:var(--line)] py-3.5 last:border-b-0"
    >
      <Link to={to} params={{ tmdbId: String(review.tmdbId) }} className="shrink-0" viewTransition>
        <img src={getPosterUrl(review.posterPath)} alt="" className="aspect-2/3 w-14 rounded-[2px] object-cover" loading="lazy" />
      </Link>
      <div className="min-w-0 flex-1">
        <p className={`kicker ${isTv ? "text-[color:var(--series)]" : "text-[color:var(--film)]"}`}>{kicker}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2">
          <Link to={to} params={{ tmdbId: String(review.tmdbId) }} className="display-4 text-foreground hover:underline" viewTransition>
            {review.title}
            {review.releaseYear ? <span className="mono-meta ml-1.5 font-normal text-muted-foreground">{review.releaseYear}</span> : null}
          </Link>
          {review.rating != null ? <RocketDisplay rating={review.rating} size="sm" /> : null}
        </p>
        {review.containsSpoilers && !isRevealed ? (
          <button type="button" onClick={() => setIsRevealed(true)} className="mono-meta mt-2 uppercase text-[color:var(--warning)] hover:underline">
            {t("profile.reviewRow.spoilersReveal")}
          </button>
        ) : (
          <Link
            to="/reviews/$username/$reviewId"
            params={{ username, reviewId: review.id }}
            className="user-text tagline mt-1.5 block text-lg text-foreground hover:underline hover:decoration-[color:var(--line-strong)]"
            viewTransition
          >
            {`“${review.content}”`}
          </Link>
        )}
        <Link
          to="/reviews/$username/$reviewId"
          params={{ username, reviewId: review.id }}
          className="mono-meta mt-2 inline-block uppercase text-muted-foreground hover:text-foreground"
          viewTransition
        >
          {t("profile.reviewRow.read")}
        </Link>
      </div>
    </article>
  );
});
