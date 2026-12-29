import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { interisWrapSectionAvailability } from "@interis/core";
import { cn } from "@/lib/utils";
import { GoalBar } from "@/features/profile/components/goal/GoalBar";
import type { InterisWrap } from "@/features/interis-wrap/api";
import {
  formatCount,
  localizedGoalProgress,
} from "@/features/interis-wrap/interis-wrap-model";
import { BigStat, RecapSection } from "./RecapBlocks";

// Reviews written, the most-liked one, Lists created and new followers.
export const RecapPeople = ({ review }: { review: InterisWrap }) => {
  const { t } = useTranslation();
  const { count, mostLiked } = review.reviews;
  if (!interisWrapSectionAvailability(review).words) return null;

  const title =
    count > 0
      ? count === 1
        ? t("interisWrap.people.titleOne", { formatted: formatCount(count) })
        : t("interisWrap.people.titleMany", { formatted: formatCount(count) })
      : t("interisWrap.people.fallbackTitle");
  const likes =
    mostLiked && mostLiked.likeCount === 1
      ? t("interisWrap.people.likeOne", { formatted: formatCount(mostLiked.likeCount) })
      : mostLiked
        ? t("interisWrap.people.likeMany", { formatted: formatCount(mostLiked.likeCount) })
        : "";

  return (
    <RecapSection label={t("interisWrap.sections.wordsPeople")} year={review.year} title={title}>
      <div className="mt-8 grid grid-cols-3 gap-4">
        <BigStat
          value={formatCount(count)}
          label={count === 1 ? t("interisWrap.people.reviewOne") : t("interisWrap.people.reviewMany")}
        />
        <BigStat
          value={formatCount(review.listsCreated)}
          label={
            review.listsCreated === 1
              ? t("interisWrap.people.listOne")
              : t("interisWrap.people.listMany")
          }
        />
        <BigStat
          value={formatCount(review.newFollowers)}
          label={
            review.newFollowers === 1
              ? t("interisWrap.people.followerOne")
              : t("interisWrap.people.followerMany")
          }
        />
      </div>
      {mostLiked ? (
        <figure className="mt-10 border-l-2 border-primary pl-4">
          <p className="kicker text-muted-foreground">
            {t("interisWrap.people.mostLiked", { likes })}
          </p>
          <blockquote className="tagline mt-2 text-xl leading-snug text-foreground sm:text-2xl">
            {mostLiked.containsSpoilers
              ? t("interisWrap.people.containsSpoilers")
              : t("interisWrap.people.quote", { excerpt: mostLiked.excerpt })}
          </blockquote>
          <figcaption className="mt-2">
            <Link
              to="/reviews/$username/$reviewId"
              params={{ username: review.user.username, reviewId: mostLiked.id }}
              className="mono-meta text-[11px] text-muted-foreground uppercase hover:text-foreground"
            >
              {t("interisWrap.people.onTitle", { title: mostLiked.mediaTitle })}
            </Link>
          </figcaption>
        </figure>
      ) : null}
    </RecapSection>
  );
};

// How the year's Watch Goal ended (or stands, for the current year).
export const RecapGoal = ({ review }: { review: InterisWrap }) => {
  const { t } = useTranslation();
  const goal = review.goal;
  if (!goal) return null;

  const progress = localizedGoalProgress(goal);
  const title = goal.reached
    ? t("interisWrap.goal.titleReached", { progress })
    : review.isPartialYear
      ? t("interisWrap.goal.titlePartial", { progress })
      : t("interisWrap.goal.titleMissed", { progress });

  return (
    <RecapSection label={t("interisWrap.sections.watchGoal")} year={review.year} title={title}>
      <div
        className={cn(
          "mt-8 grid gap-x-10 gap-y-6",
          goal.targetFilms !== null && goal.targetSeries !== null && "sm:grid-cols-2",
        )}
      >
        {goal.targetFilms !== null ? (
          <GoalBar
            label={t("interisWrap.goal.filmsLabel")}
            watched={goal.filmsWatched}
            target={goal.targetFilms}
            pace={null}
            tone="film"
          />
        ) : null}
        {goal.targetSeries !== null ? (
          <GoalBar
            label={t("interisWrap.goal.tvLabel")}
            watched={goal.seriesWatched}
            target={goal.targetSeries}
            pace={null}
            tone="series"
          />
        ) : null}
      </div>
    </RecapSection>
  );
};
