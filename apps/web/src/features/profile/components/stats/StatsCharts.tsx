import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { RatingGlyph } from "@/components/film/rating/RatingGlyph";
import { formatNumber, formatOneDecimal } from "@/lib/format-locale";
import { formatDateOnlyLabel } from "@/lib/time";
import type { MonthBar, RatingBucket } from "./stats-model";

// Vertical bars with their value on top; one hue, no grid.
export const MonthBars = ({ months }: { months: MonthBar[] }) => {
  const { t } = useTranslation();
  const max = Math.max(1, ...months.map((month) => month.count));
  return (
    <div className="flex h-36 items-end gap-1.5">
      {months.map((month) => {
        const monthName = formatDateOnlyLabel(`${month.key}-01`, { month: "short" });
        const logs = t(month.count === 1 ? "stats.logs.one" : "stats.logs.many", {
          formatted: formatNumber(month.count),
        });
        return (
          <div
            key={month.key}
            className="flex flex-1 flex-col items-center gap-1"
            aria-label={t("stats.charts.monthBarsAria", { month: monthName, logs })}
          >
            <span aria-hidden className="mono-meta h-3 text-[9px] leading-3 text-muted-foreground">
              {month.count ? formatNumber(month.count) : ""}
            </span>
            <span aria-hidden className="w-full rounded-t-[1px] bg-primary" style={{ height: `${(month.count / max) * 96}px`, opacity: month.count ? 1 : 0.15, minHeight: 2 }} />
            <span aria-hidden className="mono-meta h-3 text-[9px] leading-3 text-muted-foreground">{month.label}</span>
          </div>
        );
      })}
    </div>
  );
};

export const RatingBars = ({ buckets }: { buckets: RatingBucket[] }) => {
  const { t } = useTranslation();
  const max = Math.max(1, ...buckets.map((bucket) => bucket.count));
  return (
    <div className="flex h-36 items-end gap-[3px]">
      {buckets.map((bucket) => {
        const logs = t(bucket.count === 1 ? "stats.logs.one" : "stats.logs.many", {
          formatted: formatNumber(bucket.count),
        });
        return (
          <div
            key={bucket.rating}
            className="flex flex-1 flex-col items-center gap-1"
            aria-label={t("stats.charts.ratingBarsAria", {
              rating: formatNumber(bucket.rating),
              logs,
            })}
          >
            <span aria-hidden className="mono-meta h-3 text-[8px] leading-3 text-muted-foreground">
              {bucket.count ? formatNumber(bucket.count) : ""}
            </span>
            <span aria-hidden className="w-full rounded-t-[1px] bg-primary" style={{ height: `${(bucket.count / max) * 96}px`, opacity: bucket.count ? 1 : 0.15, minHeight: 2 }} />
            <span aria-hidden className="mono-meta h-3 text-[8px] leading-3 text-muted-foreground">
              {Number.isInteger(bucket.rating) ? formatNumber(bucket.rating) : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// Sits in the ratings header so both charts on the row start their bars at the same height.
export const AverageRating = ({ average }: { average: number }) => {
  const { t } = useTranslation();
  return (
    <span className="mono-meta inline-flex shrink-0 items-center gap-1 text-[10px] leading-none text-primary">
      <RatingGlyph className="size-3" />
      {t("stats.charts.average", { value: formatOneDecimal(average) })}
    </span>
  );
};

type RankedRow = { label: string; count: number; slug?: string | null };

// Horizontal bars for top genres and directors.
export const RankedBars = ({ rows }: { rows: RankedRow[] }) => {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <ul className="space-y-1.5">
      {rows.map((row) => (
        <li key={row.label} className="body-s">
          <div className="flex justify-between gap-2">
            {row.slug ? (
              <Link to="/director/$slug" params={{ slug: row.slug }} className="truncate text-foreground hover:underline" viewTransition>
                {row.label}
              </Link>
            ) : (
              <span className="truncate text-foreground">{row.label}</span>
            )}
            <span className="mono-meta text-muted-foreground">{formatNumber(row.count)}</span>
          </div>
          <span aria-hidden className="mt-0.5 block h-1 rounded-[1px] bg-primary" style={{ width: `${(row.count / max) * 100}%` }} />
        </li>
      ))}
    </ul>
  );
};
