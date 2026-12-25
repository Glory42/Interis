import { Link } from "@tanstack/react-router";
import { Slate } from "@/components/film/Slate";
import { currentYearReviewYear } from "@interis/core";
import { useTranslation } from "react-i18next";
import { recapYearFor } from "@/features/year-review/year-review-model";

type RecapEntryCardProps = { username: string; now?: Date };

// The owner's way into their recap from Stats and the profile overview.
export const RecapEntryCard = ({ username, now: nowProp }: RecapEntryCardProps) => {
  const { t } = useTranslation();
  const now = nowProp ?? new Date();
  const year = recapYearFor(now);
  const isPartialYear = year === currentYearReviewYear(now);

  return (
    <Link
      to="/recap/$username/$year"
      params={{ username, year: String(year) }}
      className="group block overflow-hidden rounded-[3px] border border-[color:var(--line)] transition-colors hover:border-[color:var(--line-strong)]"
    >
      <Slate
        left={[t("yearReview.hero.kicker")]}
        right={[
          isPartialYear
            ? t("yearReview.entryCard.partial")
            : t("yearReview.entryCard.fullYear"),
        ]}
      />
      <div className="flex items-end justify-between gap-4 p-4">
        <div className="min-w-0">
          <p className="font-display text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl">
            {t("yearReview.entryCard.title", { year })}
          </p>
          <p className="body-s mt-1 text-muted-foreground">
            {t("yearReview.entryCard.description")}
          </p>
        </div>
        <span aria-hidden className="mono-meta shrink-0 text-[11px] text-primary uppercase group-hover:underline">
          {t("yearReview.entryCard.play")}
        </span>
      </div>
    </Link>
  );
};
