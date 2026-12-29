import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { InterisWrap } from "@/features/interis-wrap/api";
import { compareWith, formatCount, yearHeading } from "@/features/interis-wrap/interis-wrap-model";
import { BigStat } from "./RecapBlocks";

type RecapHeroProps = { review: InterisWrap; isOwner: boolean; actions: ReactNode };

// The year in three numbers, against last year's when there is one.
export const RecapHero = ({ review, isOwner, actions }: RecapHeroProps) => {
  const { t } = useTranslation();
  const { totals, previousYear: previous } = review;
  const compare = (current: number, before: number | undefined) =>
    previous && before !== undefined ? compareWith(current, before, review.year - 1) : null;
  const name = review.user.displayName;

  const entries =
    totals.logs === 1
      ? t("interisWrap.counts.diaryEntryOne", { formatted: formatCount(totals.logs) })
      : t("interisWrap.counts.diaryEntryMany", { formatted: formatCount(totals.logs) });
  const summaryParts: string[] = [entries];
  if (totals.rewatchLogs > 0) {
    summaryParts.push(
      totals.rewatchLogs === 1
        ? t("interisWrap.counts.rewatchOne", { formatted: formatCount(totals.rewatchLogs) })
        : t("interisWrap.counts.rewatchMany", { formatted: formatCount(totals.rewatchLogs) }),
    );
  }
  if (totals.episodes > 0) {
    summaryParts.push(
      totals.episodes === 1
        ? t("interisWrap.counts.episodeOne", { formatted: formatCount(totals.episodes) })
        : t("interisWrap.counts.episodeMany", { formatted: formatCount(totals.episodes) }),
    );
  }

  return (
    <header className="animate-fade-up pb-10">
      <p className="kicker text-primary">{t("interisWrap.hero.kicker")}</p>
      <h1 className="mt-2 font-display text-6xl leading-[0.92] font-bold tracking-tight text-foreground sm:text-8xl">
        {yearHeading(review)}
      </h1>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">{actions}</div>

      {review.depth === "empty" ? (
        <p className="body mt-10 max-w-md text-muted-foreground">
          {isOwner
            ? t("interisWrap.hero.emptyOwner", { year: review.year })
            : t("interisWrap.hero.emptyVisitor", { name, year: review.year })}
        </p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
          <BigStat
            value={formatCount(totals.films)}
            label={totals.films === 1 ? t("interisWrap.hero.filmOne") : t("interisWrap.hero.filmMany")}
            detail={compare(totals.films, previous?.films)}
            tone="film"
          />
          <BigStat
            value={formatCount(totals.series)}
            label={t("interisWrap.hero.series")}
            detail={compare(totals.series, previous?.series)}
            tone="series"
          />
          <BigStat
            value={t("interisWrap.hero.hoursValue", { hours: formatCount(totals.hoursWatched) })}
            label={t("interisWrap.hero.watched")}
            detail={
              compare(totals.hoursWatched, previous?.hoursWatched) ??
              t("interisWrap.hero.splitDetail", {
                filmHours: formatCount(totals.filmHours),
                seriesHours: formatCount(totals.seriesHours),
              })
            }
            tone="primary"
          />
        </div>
      )}
      {review.depth !== "empty" ? (
        <p className="mono-meta mt-6 text-[10px] text-muted-foreground uppercase">
          {summaryParts.join(" · ")}
        </p>
      ) : null}
    </header>
  );
};
