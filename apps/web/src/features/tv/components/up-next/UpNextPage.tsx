import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, Tv } from "lucide-react";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/Skeleton";
import type { UpNextItem, UpNextResponse } from "@/features/tv/api";
import { useUpNext } from "@/features/tv/hooks/useTv";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";
import { AiringSoonList } from "./AiringSoonList";
import { UpNextQueueRow } from "./UpNextQueueRow";

const QueueGroup = ({ title, items }: { title: string; items: UpNextItem[] }) => {
  const { t } = useTranslation();
  const countLabel = t(
    items.length === 1 ? "tvUpNext.showCountOne" : "tvUpNext.showCountMany",
    { formattedCount: formatNumber(items.length) },
  );

  return (
    <section aria-label={title} className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="kicker text-muted-foreground">{title}</h2>
        <span className="mono-meta text-[10px] uppercase text-muted-foreground">
          {countLabel}
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <UpNextQueueRow key={item.series.tmdbId} item={item} />
        ))}
      </div>
    </section>
  );
};

const UpNextSkeleton = () => (
  <div className="flex flex-col gap-8" aria-hidden>
    <div className="flex flex-col gap-2.5">
      <Skeleton className="h-3.5 w-40" />
      <Skeleton className="h-[145px] w-full rounded-[3px]" />
    </div>
    <div className="flex flex-col gap-4">
      <Skeleton className="h-3.5 w-48" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton key={index} className="h-32 w-full rounded-[3px]" />
        ))}
      </div>
    </div>
  </div>
);

// "3 shows in progress · 5 episodes in the next 14 days", the page's one-line overview.
const summaryOf = (data: UpNextResponse) => {
  const airing = data.airingSoon.reduce((sum, group) => sum + group.episodes.length, 0);
  const showCount = data.upNext.length;
  return [
    showCount > 0
      ? translate(
          showCount === 1
            ? "tvUpNext.summaryInProgressOne"
            : "tvUpNext.summaryInProgressMany",
          { formattedCount: formatNumber(showCount) },
        )
      : null,
    airing > 0
      ? translate(
          airing === 1 ? "tvUpNext.summaryAiringOne" : "tvUpNext.summaryAiringMany",
          { formattedCount: formatNumber(airing) },
        )
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
};

// "What do I watch next?": the watch queue in full-width rows, then the next
// two weeks on a horizontal calendar rail.
export const UpNextPage = () => {
  const { t } = useTranslation();
  const upNextQuery = useUpNext();
  const data = upNextQuery.data;
  const newItems = data?.upNext.filter((item) => item.newEpisodesCount > 0) ?? [];
  const otherItems = data?.upNext.filter((item) => item.newEpisodesCount === 0) ?? [];
  const airingCount = data?.airingSoon.reduce((sum, group) => sum + group.episodes.length, 0) ?? 0;
  const summary = data ? summaryOf(data) : "";
  const airingCountLabel = t(
    airingCount === 1 ? "tvUpNext.episodeCountOne" : "tvUpNext.episodeCountMany",
    { formattedCount: formatNumber(airingCount) },
  );

  return (
    <main className="mx-auto w-full max-w-[1320px] px-4 pt-6 pb-24 md:px-6 md:pt-8 md:pb-16">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(32px,4vw,40px)] leading-none font-bold tracking-[-0.02em] text-foreground">
            {t("tvUpNext.upNextTitle")}
          </h1>
          {summary ? <p className="mono-meta mt-2 uppercase text-muted-foreground">{summary}</p> : null}
        </div>
        <Link
          to="/serials"
          className="mono-meta inline-flex items-center gap-1.5 rounded-[3px] border border-[color:var(--line)] px-3 py-1.5 uppercase text-muted-foreground transition-colors hover:border-[color:var(--line-strong)] hover:text-foreground"
          viewTransition
        >
          {t("tvUpNext.browseTv")}
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </header>

      {upNextQuery.isPending ? <UpNextSkeleton /> : null}
      {upNextQuery.isError ? (
        <ErrorState title={t("tvUpNext.loadError")} onRetry={() => void upNextQuery.refetch()} />
      ) : null}

      {data ? (
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            {data.upNext.length === 0 ? (
              <EmptyState
                icon={Tv}
                title={t("tvUpNext.emptyTitle")}
                description={t("tvUpNext.emptyDescription")}
              />
            ) : (
              <>
                {newItems.length > 0 ? (
                  <QueueGroup title={t("tvUpNext.newSinceLastWatched")} items={newItems} />
                ) : null}
                {otherItems.length > 0 ? (
                  <QueueGroup title={t("tvUpNext.continueWatching")} items={otherItems} />
                ) : null}
              </>
            )}
          </div>

          <section aria-label={t("tvUpNext.airingSoonTitle")} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <div className="flex items-center gap-2">
                <CalendarClock aria-hidden className="size-3.5" style={{ color: SERIES_MODULE_STYLES.accent }} />
                <h2 className="kicker text-foreground">
                  {t("tvUpNext.airingSoonTitle")}{" "}
                  <span className="text-muted-foreground">{t("tvUpNext.next14Days")}</span>
                </h2>
              </div>
              {airingCount > 0 ? (
                <span className="mono-meta text-[10px] uppercase text-muted-foreground">
                  {airingCountLabel}
                </span>
              ) : null}
            </div>
            {data.airingSoon.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title={t("tvUpNext.airingSoonEmptyTitle")}
                description={t("tvUpNext.airingSoonEmptyDescription")}
              />
            ) : (
              <AiringSoonList airingSoon={data.airingSoon} today={data.today} />
            )}
          </section>
        </div>
      ) : null}
    </main>
  );
};
