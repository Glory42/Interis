import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/features/locale/useLocale";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { FeedDayList } from "@/features/feed/components/FeedDayList";
import { FeedFilterSentence } from "@/features/feed/components/FeedFilterSentence";
import { toFeedDays } from "@/features/feed/components/feed-days";
import type { FeedFilter } from "@/features/feed/types";
import { QuickLogComposer } from "@/features/feed/components/QuickLogComposer";
import { FeedRail } from "@/features/feed/components/FeedRail";
import { FindPeopleSection } from "@/features/feed/components/FindPeopleSection";
import { FeedGoalReached } from "@/features/feed/components/FeedGoalReached";
import { RecapBanner } from "@/features/interis-wrap/components/RecapBanner";
import { useGroupedFeed, useMyFeedSummary, useTrendingNow } from "@/features/feed/hooks/useFeed";
import { useTrendingSeries } from "@/features/tv/hooks/useTv";
import { UpNextStrip } from "@/features/tv/components/up-next/UpNextStrip";

export const HomePage = () => {
  const { t } = useTranslation();
  const locale = useLocale();
  const { user, isUserLoading } = useAuth();
  const [activeFilter, setActiveFilter] = useState<FeedFilter>("all");

  const isFollowingEnabled = Boolean(user);
  const followingFeedQuery = useGroupedFeed(activeFilter, isFollowingEnabled);
  const movieTrendingQuery = useTrendingNow(6);
  const serialTrendingQuery = useTrendingSeries();
  const summaryQuery = useMyFeedSummary(isFollowingEnabled);

  const feedDays = useMemo(
    () => toFeedDays(followingFeedQuery.data?.pages.flatMap((page) => page.rows) ?? [], locale),
    [followingFeedQuery.data, locale],
  );
  const isFeedLoading = isUserLoading || (isFollowingEnabled && followingFeedQuery.isPending);
  const isFeedError = isFollowingEnabled ? followingFeedQuery.isError : false;

  const summary = summaryQuery.data;
  const isFollowingNobody = summary?.counts.following === 0;

  const isFetchingMoreFeed = isFollowingEnabled && followingFeedQuery.isFetchingNextPage;
  const canShowMoreFeed =
    isFollowingEnabled &&
    !isFeedLoading &&
    !isFeedError &&
    followingFeedQuery.hasNextPage;

  return (
    <section className="mx-auto w-full max-w-[1032px] px-4 pt-8 pb-16">
      <div className="flex flex-col gap-10 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1 lg:max-w-2xl">
          {summary ? <RecapBanner key={summary.id} userId={summary.id} username={summary.username} /> : null}

          {summary?.goal?.reached ? (
            <FeedGoalReached
              key={`${summary.id}:${summary.goal.year}`}
              userId={summary.id}
              username={summary.username}
              goal={summary.goal}
            />
          ) : null}
          <UpNextStrip enabled={isFollowingEnabled} />

          <div id="quick-log-composer" className="mb-4 rounded-[3px] border border-[color:var(--line)] p-3">
            <QuickLogComposer user={user} />
          </div>

          {isFollowingNobody ? <FindPeopleSection /> : null}

          <div className="mb-5">
            <FeedFilterSentence filter={activeFilter} onChange={setActiveFilter} />
          </div>

          <div className="animate-fade-up">
            <FeedDayList isLoading={isFeedLoading} isError={isFeedError} days={feedDays} />
          </div>

          {canShowMoreFeed ? (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                disabled={isFetchingMoreFeed}
                onClick={() => {
                  void followingFeedQuery.fetchNextPage();
                }}
                className="theme-kicker border border-border/60 px-5 py-2 text-[10px] uppercase text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isFetchingMoreFeed ? t("feed.home.loadingMore") : t("feed.home.showMore")}
              </button>
            </div>
          ) : null}
        </div>

        <aside className="w-full shrink-0 lg:sticky lg:top-16 lg:w-60">
          <FeedRail
            films={movieTrendingQuery.data ?? []}
            shows={serialTrendingQuery.data ?? []}
            week={summary?.week ?? null}
            isLoading={movieTrendingQuery.isPending || serialTrendingQuery.isPending}
          />
        </aside>
      </div>
    </section>
  );
};
