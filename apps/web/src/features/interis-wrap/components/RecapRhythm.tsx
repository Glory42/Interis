import { useTranslation } from "react-i18next";
import { DayHeatmap } from "@/features/profile/components/stats/DayHeatmap";
import { toDayHeatmap } from "@/features/profile/components/stats/day-heatmap-model";
import { MonthBars } from "@/features/profile/components/stats/StatsCharts";
import type { InterisWrap } from "@/features/interis-wrap/api";
import {
  formatCount,
  formatDay,
  heatmapEnd,
  monthName,
  toMonthBars,
} from "@/features/interis-wrap/interis-wrap-model";
import { Fact, RecapSection, RecapTitleLink } from "./RecapBlocks";

type RecapRhythmProps = { review: InterisWrap; now: Date };

// When they watched: months, the busiest one, the longest daily streak, first and last watch.
export const RecapRhythm = ({ review, now }: RecapRhythmProps) => {
  const { t } = useTranslation();
  const busiest = review.busiestMonth;
  const streak = review.longestStreak;
  const title = busiest
    ? t("interisWrap.rhythm.busiestTitle", {
        month: monthName(busiest.month),
        logs:
          busiest.count === 1
            ? t("interisWrap.counts.logOne", { formatted: formatCount(busiest.count) })
            : t("interisWrap.counts.logMany", { formatted: formatCount(busiest.count) }),
      })
    : t("interisWrap.rhythm.fallbackTitle");

  return (
    <RecapSection label={t("interisWrap.sections.rhythm")} year={review.year} title={title}>
      <div className="mt-8">
        <MonthBars months={toMonthBars(review)} />
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {streak ? (
          <Fact label={t("interisWrap.rhythm.longestStreak")}>
            <p className="display-2 text-foreground">
              {streak.days === 1
                ? t("interisWrap.counts.dayOne", { formatted: formatCount(streak.days) })
                : t("interisWrap.counts.dayMany", { formatted: formatCount(streak.days) })}
            </p>
            <p className="mono-meta text-[10px] text-muted-foreground uppercase">
              {streak.days === 1
                ? formatDay(streak.start)
                : `${formatDay(streak.start)} – ${formatDay(streak.end)}`}
            </p>
          </Fact>
        ) : null}
        {review.firstWatch ? (
          <Fact label={t("interisWrap.rhythm.firstWatch")}>
            <RecapTitleLink title={review.firstWatch} meta={formatDay(review.firstWatch.watchedDate)} />
          </Fact>
        ) : null}
        {review.lastWatch ? (
          <Fact
            label={
              review.isPartialYear
                ? t("interisWrap.rhythm.latestWatch")
                : t("interisWrap.rhythm.lastWatch")
            }
          >
            <RecapTitleLink title={review.lastWatch} meta={formatDay(review.lastWatch.watchedDate)} />
          </Fact>
        ) : null}
      </div>
      <div className="mt-8">
        <DayHeatmap weeks={toDayHeatmap(review.logsPerDay, heatmapEnd(review, now))} year={review.year} />
      </div>
    </RecapSection>
  );
};
