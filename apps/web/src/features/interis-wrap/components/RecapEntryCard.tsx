import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { Slate } from "@/components/film/Slate";
import { Button } from "@/components/ui/button";
import { currentInterisWrapYear } from "@interis/core";
import { useTranslation } from "react-i18next";
import { recapYearFor } from "@/features/interis-wrap/interis-wrap-model";

type RecapEntryCardProps = { username: string; now?: Date };

// The owner's way into their recap from Stats and the profile overview.
export const RecapEntryCard = ({ username, now: nowProp }: RecapEntryCardProps) => {
  const { t } = useTranslation();
  const now = nowProp ?? new Date();
  const year = recapYearFor(now);
  const isPartialYear = year === currentInterisWrapYear(now);

  return (
    <Link
      to="/recap/$username/$year"
      params={{ username, year: String(year) }}
      className="recap-entry group relative block overflow-hidden rounded-[4px] border border-[color:var(--line)] bg-[color:var(--slate)] transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-[color:var(--line-strong)] hover:shadow-[0_22px_44px_-32px_color-mix(in_srgb,var(--background)_90%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span aria-hidden className="recap-entry-perf" />
      <Slate
        left={[t("interisWrap.hero.kicker")]}
        right={[
          isPartialYear
            ? t("interisWrap.entryCard.partial")
            : t("interisWrap.entryCard.fullYear"),
        ]}
      />
      <span
        aria-hidden
        className="recap-entry-year pointer-events-none absolute -right-3 -bottom-6 font-display text-[7.5rem] leading-none font-bold tracking-[-0.08em] text-[color:var(--fg)]/[0.045] select-none sm:-right-2 sm:text-[10rem]"
      >
        {year}
      </span>
      <div className="relative flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:p-6">
        <div className="min-w-0 max-w-2xl">
          <p className="font-display text-[1.7rem] leading-[1.02] font-bold tracking-tight text-foreground sm:text-4xl">
            {t("interisWrap.entryCard.title", { year })}
          </p>
          <p className="body-s mt-2 max-w-xl text-muted-foreground">
            {t("interisWrap.entryCard.description")}
          </p>
        </div>
        <Button
          asChild
          variant="primary"
          size="lg"
          className="pointer-events-none shrink-0 group-hover:bg-primary/85 group-active:translate-y-px"
        >
          <span>
            <Play aria-hidden className="size-3.5 fill-current" />
            {t("interisWrap.entryCard.play")}
          </span>
        </Button>
      </div>
    </Link>
  );
};
