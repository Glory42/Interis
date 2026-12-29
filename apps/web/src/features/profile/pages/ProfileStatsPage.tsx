import { useTranslation } from "react-i18next";
import { ReelCells } from "@/components/film/ReelCells";
import { DayHeatmap } from "@/features/profile/components/stats/DayHeatmap";
import { toDayHeatmap } from "@/features/profile/components/stats/day-heatmap-model";
import { AverageRating, MonthBars, RankedBars, RatingBars } from "@/features/profile/components/stats/StatsCharts";
import { STATS_MIN_LOGS, fillLastTwelveMonths, toRatingBuckets } from "@/features/profile/components/stats/stats-model";
import { useIsOwnProfile, useUserProfile } from "@/features/profile/hooks/useProfile";
import { useDetailedStats } from "@/features/profile/hooks/useProfileStats";
import { StatsSkeleton } from "@/components/ui/PageSkeletons";
import { WatchGoalCard } from "@/features/profile/components/goal/WatchGoalCard";
import { RecapEntryCard } from "@/features/interis-wrap/components/RecapEntryCard";
import { formatNumber, formatOneDecimal } from "@/lib/format-locale";

type ProfileStatsPageProps = {
  username: string;
  now?: Date;
};

const Headline = ({ value, label }: { value: string; label: string }) => (
  <div>
    <p className="display-2 leading-none text-foreground">{value}</p>
    <p className="kicker mt-1 text-muted-foreground">{label}</p>
  </div>
);

type BlockProps = { title: string; aside?: React.ReactNode; children: React.ReactNode };

const Block = ({ title, aside, children }: BlockProps) => (
  <section aria-label={title}>
    <div className="mb-2 flex min-h-4 items-center justify-between gap-3">
      <p className="kicker min-w-0 text-muted-foreground">{title}</p>
      {aside}
    </div>
    {children}
  </section>
);

export const ProfileStatsPage = ({ username, now: nowProp }: ProfileStatsPageProps) => {
  const { t } = useTranslation();
  const now = nowProp ?? new Date();
  const statsQuery = useDetailedStats(username);
  const profileQuery = useUserProfile(username);
  const isOwner = useIsOwnProfile(username);
  const logged = (profileQuery.data?.stats?.movieEntryCount ?? 0) + (profileQuery.data?.stats?.serialEntryCount ?? 0);
  const yearText = formatNumber(now.getFullYear(), { useGrouping: false });

  if (statsQuery.isPending || profileQuery.isPending) {
    return <StatsSkeleton />;
  }

  if (statsQuery.isError) {
    return <p className="body-s text-[color:var(--danger)]">{t("stats.page.loadError")}</p>;
  }

  const goal = (
    <>
      {isOwner ? <RecapEntryCard username={username} now={now} /> : null}
      <WatchGoalCard username={username} isOwner={isOwner} now={now} />
    </>
  );

  if (logged < STATS_MIN_LOGS) {
    return (
      <div className="space-y-7">
        {goal}
        <div className="border-t border-[color:var(--line)] pt-4">
          <p className="body-s text-muted-foreground">
            {isOwner
              ? t("stats.page.ownerMoreLogs", { formatted: formatNumber(Math.max(0, STATS_MIN_LOGS - logged)) })
              : t("stats.page.visitorLowLogs")}
          </p>
          {isOwner ? <ReelCells total={STATS_MIN_LOGS} watched={logged} tone="film" className="mt-2" /> : null}
        </div>
      </div>
    );
  }

  const stats = statsQuery.data;
  const reviews = profileQuery.data?.stats?.reviewCount ?? 0;
  const averageRatingValue = stats.averageRating !== null ? formatOneDecimal(stats.averageRating) : "—";
  const hoursText = t("stats.page.hoursValue", { hours: formatNumber(Math.round(stats.hoursWatched)) });
  const ratingsTitle = t("stats.page.blocks.ratingsTitle", {
    formatted: formatNumber(stats.ratedLogCount),
  });

  return (
    <div className="space-y-7">
      <div className="grid grid-cols-2 gap-4 border-b border-[color:var(--line)] pb-4 sm:grid-cols-4">
        <Headline value={formatNumber(logged)} label={t("stats.page.headline.logged")} />
        <Headline value={formatNumber(reviews)} label={t("stats.page.headline.reviews")} />
        <Headline value={averageRatingValue} label={t("stats.page.headline.averageRating")} />
        <Headline value={hoursText} label={t("stats.page.headline.watched")} />
      </div>

      {goal}

      <Block title={t("stats.page.blocks.heatmapTitle", { year: yearText })}>
        <DayHeatmap weeks={toDayHeatmap(stats.logsPerDay, now)} year={now.getFullYear()} />
      </Block>

      <div className="grid gap-6 md:grid-cols-[1fr_1.5fr]">
        <Block title={t("stats.page.blocks.monthTitle")}>
          <MonthBars months={fillLastTwelveMonths(stats.entriesPerMonth, now)} />
        </Block>
        <Block
          title={ratingsTitle}
          aside={stats.averageRating !== null ? <AverageRating average={stats.averageRating} /> : null}
        >
          <RatingBars buckets={toRatingBuckets(stats.ratingDistribution)} />
        </Block>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Block title={t("stats.page.blocks.topGenres")}>
          {stats.topGenres.length > 0 ? (
            <RankedBars rows={stats.topGenres.map((row) => ({ label: row.genre, count: row.count }))} />
          ) : (
            <p className="body-s text-muted-foreground">{t("stats.page.blocks.notEnoughData")}</p>
          )}
        </Block>
        <Block title={t("stats.page.blocks.topDirectors")}>
          {stats.topDirectors.length > 0 ? (
            <RankedBars rows={stats.topDirectors.map((row) => ({ label: row.director, count: row.count, slug: row.slug }))} />
          ) : (
            <p className="body-s text-muted-foreground">{t("stats.page.blocks.notEnoughData")}</p>
          )}
        </Block>
      </div>
    </div>
  );
};
