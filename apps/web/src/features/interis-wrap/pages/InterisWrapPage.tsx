import { Link } from "@tanstack/react-router";
import { localizedRecapShareText } from "@/lib/localized-share-meta";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { StatsSkeleton } from "@/components/ui/PageSkeletons";
import { useIsOwnProfile } from "@/features/profile/hooks/useProfile";
import { useInterisWrap } from "@/features/interis-wrap/hooks/useInterisWrap";
import type { InterisWrap } from "@/features/interis-wrap/api";
import {
  formatDay,
  formatRatingMeta,
  selectableYears,
} from "@/features/interis-wrap/interis-wrap-model";
import { RecapHero } from "@/features/interis-wrap/components/RecapHero";
import { RecapRhythm } from "@/features/interis-wrap/components/RecapRhythm";
import { RecapTaste } from "@/features/interis-wrap/components/RecapTaste";
import { RecapRatings } from "@/features/interis-wrap/components/RecapRatings";
import { RecapGoal, RecapPeople } from "@/features/interis-wrap/components/RecapPeople";
import { Fact, RecapSection, RecapTitleLink } from "@/features/interis-wrap/components/RecapBlocks";
import { RecapShareButton } from "@/features/interis-wrap/components/RecapShareButton";
import { RecapYearSelector } from "@/features/interis-wrap/components/RecapYearSelector";
import { isApiError } from "@/lib/api-client";

type InterisWrapPageProps = { username: string; year: number; now?: Date };

// A thin year's short version: what they watched, without charts of near-empty months.
const RecapThin = ({ review }: { review: InterisWrap }) => {
  const { t } = useTranslation();
  const titles = [review.firstWatch, ...review.topRated, review.lastWatch].filter((title) => title !== null);
  const seen = new Set<string>();
  const unique = titles.filter((title) => {
    const key = `${title.mediaType}:${title.tmdbId}`;
    return seen.has(key) ? false : (seen.add(key), true);
  });

  return (
    <RecapSection
      label={t("interisWrap.thin.label")}
      year={review.year}
      title={review.isPartialYear ? t("interisWrap.thin.titlePartial") : t("interisWrap.thin.title")}
    >
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {unique.slice(0, 4).map((title) => (
          <Fact
            key={`${title.mediaType}:${title.tmdbId}`}
            label={
              "watchedDate" in title
                ? formatDay(title.watchedDate)
                : t("interisWrap.thin.highlyRated")
            }
          >
            <RecapTitleLink
              title={title}
              meta={"rating" in title ? formatRatingMeta(title.rating) : null}
            />
          </Fact>
        ))}
      </div>
    </RecapSection>
  );
};

export const InterisWrapPage = ({ username, year, now: nowProp }: InterisWrapPageProps) => {
  const { t } = useTranslation();
  const now = nowProp ?? new Date();
  const isOwner = useIsOwnProfile(username);
  const query = useInterisWrap(username, year);

  if (query.isPending) return <StatsSkeleton />;
  if (query.isError) {
    return (
      <p className="body-s text-muted-foreground">
        {isApiError(query.error) && query.error.status === 404
          ? t("interisWrap.page.unavailable")
          : t("interisWrap.page.loadError")}
      </p>
    );
  }

  const review = query.data;
  const actions = (
    <>
      <Button variant="primary" size="md" asChild>
        <Link
          to="/recap/$username/$year"
          params={{ username: review.user.username, year: String(review.year) }}
        >
          {t("interisWrap.page.playRecap")}
        </Link>
      </Button>
      <RecapShareButton
        username={review.user.username}
        year={review.year}
        title={localizedRecapShareText(review).title}
        personaId={review.persona?.id ?? null}
      />
      <RecapYearSelector username={review.user.username} years={selectableYears(review, now)} activeYear={review.year} />
    </>
  );

  return (
    <article
      aria-label={t("interisWrap.page.articleLabel", {
        name: review.user.displayName,
        year: review.year,
      })}
    >
      <RecapHero review={review} isOwner={isOwner} actions={actions} />
      {review.depth === "full" ? (
        <>
          <RecapRhythm review={review} now={now} />
          <RecapTaste review={review} />
          <RecapRatings review={review} />
          <RecapPeople review={review} />
        </>
      ) : null}
      {review.depth === "thin" ? <RecapThin review={review} /> : null}
      <RecapGoal review={review} />
    </article>
  );
};
