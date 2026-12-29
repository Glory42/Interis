import { useTranslation } from "react-i18next";
import { interisWrapSectionAvailability } from "@interis/core";
import { PosterCard } from "@/components/film/PosterCard";
import { RocketDisplay } from "@/components/film/rating/RocketDisplay";
import type { InterisWrap } from "@/features/interis-wrap/api";
import {
  formatCount,
  formatRating,
  formatRatingMeta,
} from "@/features/interis-wrap/interis-wrap-model";
import { Fact, RecapSection, RecapTitleLink } from "./RecapBlocks";

// Highest rated titles on the rocket scale, the most rewatched one, and their average
// against the Community Rating of the same titles.
export const RecapRatings = ({ review }: { review: InterisWrap }) => {
  const { t } = useTranslation();
  const { average, communityAverage, ratedLogs } = review.ratings;
  if (!interisWrapSectionAvailability(review).taste) return null;

  const title =
    average === null
      ? t("interisWrap.ratings.titleRewatched", { title: review.mostRewatched?.title ?? "" })
      : communityAverage === null || Math.abs(average - communityAverage) < 0.05
        ? t("interisWrap.ratings.titleAverage", { average: formatRating(average) })
        : average > communityAverage
          ? t("interisWrap.ratings.titleKinder", {
              average: formatRating(average),
              community: formatRating(communityAverage),
            })
          : t("interisWrap.ratings.titleTougher", {
              average: formatRating(average),
              community: formatRating(communityAverage),
            });
  const ratedLogsLabel =
    ratedLogs === 1
      ? t("interisWrap.ratings.ratedLogOne", { formatted: formatCount(ratedLogs) })
      : t("interisWrap.ratings.ratedLogMany", { formatted: formatCount(ratedLogs) });

  return (
    <RecapSection label={t("interisWrap.sections.ratings")} year={review.year} title={title}>
      {review.topRated.length > 0 ? (
        <div className="mt-8">
          <p className="kicker mb-3 text-muted-foreground">{t("interisWrap.ratings.highestRated")}</p>
          <ol className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {review.topRated.map((entry) => (
              <li key={`${entry.mediaType}:${entry.tmdbId}`}>
                <PosterCard media={entry} size="S" meta={formatRatingMeta(entry.rating)} />
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {average !== null ? (
          <Fact label={t("interisWrap.ratings.averageLabel", { logs: ratedLogsLabel })}>
            <RocketDisplay rating={Math.round(average * 2) / 2} size="sm" />
            <p className="mono-meta mt-1 text-[10px] text-muted-foreground uppercase">
              {formatRatingMeta(average, 2)}
            </p>
          </Fact>
        ) : null}
        {communityAverage !== null ? (
          <Fact label={t("interisWrap.ratings.community")}>
            <RocketDisplay rating={Math.round(communityAverage * 2) / 2} size="sm" />
            <p className="mono-meta mt-1 text-[10px] text-muted-foreground uppercase">
              {formatRatingMeta(communityAverage, 2)}
            </p>
          </Fact>
        ) : null}
        {review.mostRewatched ? (
          <Fact label={t("interisWrap.ratings.mostRewatched")}>
            <RecapTitleLink
              title={review.mostRewatched}
              meta={
                review.mostRewatched.logCount === 1
                  ? t("interisWrap.ratings.watchOne", {
                      formatted: formatCount(review.mostRewatched.logCount),
                    })
                  : t("interisWrap.ratings.watchMany", {
                      formatted: formatCount(review.mostRewatched.logCount),
                    })
              }
            />
          </Fact>
        ) : null}
      </div>
    </RecapSection>
  );
};
