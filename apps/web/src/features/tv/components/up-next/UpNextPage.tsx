import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarClock, Tv } from "lucide-react";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/Skeleton";
import type { UpNextItem, UpNextResponse } from "@/features/tv/api";
import { useUpNext } from "@/features/tv/hooks/useTv";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { AiringSoonList } from "./AiringSoonList";
import { UpNextQueueRow } from "./UpNextQueueRow";

const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

const QueueGroup = ({ title, items }: { title: string; items: UpNextItem[] }) => (
  <section aria-label={title} className="flex flex-col gap-2.5">
    <div className="flex items-center justify-between gap-3">
      <h2 className="kicker text-muted-foreground">{title}</h2>
      <span className="mono-meta text-[10px] uppercase text-muted-foreground">
        {plural(items.length, "show")}
      </span>
    </div>
    <div className="flex flex-col gap-2">
      {items.map((item) => (
        <UpNextQueueRow key={item.series.tmdbId} item={item} />
      ))}
    </div>
  </section>
);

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
  return [
    data.upNext.length > 0 ? `${plural(data.upNext.length, "show")} in progress` : null,
    airing > 0 ? `${plural(airing, "episode")} in the next 14 days` : null,
  ]
    .filter(Boolean)
    .join(" · ");
};

// "What do I watch next?": the watch queue in full-width rows, then the next
// two weeks on a horizontal calendar rail.
export const UpNextPage = () => {
  const upNextQuery = useUpNext();
  const data = upNextQuery.data;
  const newItems = data?.upNext.filter((item) => item.newEpisodesCount > 0) ?? [];
  const otherItems = data?.upNext.filter((item) => item.newEpisodesCount === 0) ?? [];
  const airingCount = data?.airingSoon.reduce((sum, group) => sum + group.episodes.length, 0) ?? 0;
  const summary = data ? summaryOf(data) : "";

  return (
    <main className="mx-auto w-full max-w-[1320px] px-4 pt-6 pb-24 md:px-6 md:pt-8 md:pb-16">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(32px,4vw,40px)] leading-none font-bold tracking-[-0.02em] text-foreground">
            Up next
          </h1>
          {summary ? <p className="mono-meta mt-2 uppercase text-muted-foreground">{summary}</p> : null}
        </div>
        <Link
          to="/serials"
          className="mono-meta inline-flex items-center gap-1.5 rounded-[3px] border border-[color:var(--line)] px-3 py-1.5 uppercase text-muted-foreground transition-colors hover:border-[color:var(--line-strong)] hover:text-foreground"
          viewTransition
        >
          Browse TV
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </header>

      {upNextQuery.isPending ? <UpNextSkeleton /> : null}
      {upNextQuery.isError ? (
        <ErrorState title="Couldn't load what's up next" onRetry={() => void upNextQuery.refetch()} />
      ) : null}

      {data ? (
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-6">
            {data.upNext.length === 0 ? (
              <EmptyState
                icon={Tv}
                title="Nothing up next"
                description="Mark an episode watched on any show and its next one lands here."
              />
            ) : (
              <>
                {newItems.length > 0 ? <QueueGroup title="New since you last watched" items={newItems} /> : null}
                {otherItems.length > 0 ? <QueueGroup title="Continue watching" items={otherItems} /> : null}
              </>
            )}
          </div>

          <section aria-label="Airing soon" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <div className="flex items-center gap-2">
                <CalendarClock aria-hidden className="size-3.5" style={{ color: SERIES_MODULE_STYLES.accent }} />
                <h2 className="kicker text-foreground">
                  Airing soon <span className="text-muted-foreground">· next 14 days</span>
                </h2>
              </div>
              {airingCount > 0 ? (
                <span className="mono-meta text-[10px] uppercase text-muted-foreground">
                  {plural(airingCount, "episode")}
                </span>
              ) : null}
            </div>
            {data.airingSoon.length === 0 ? (
              <EmptyState
                icon={CalendarClock}
                title="Nothing airing soon"
                description="No new episodes from the shows you watch or watchlisted in the next two weeks."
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
