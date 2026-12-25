import { LoadingRegion } from "@/components/ui/PageSkeletons";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { SentenceSelect } from "@/components/ui/SentenceSelect";
import { ProfileTabEmptyState } from "@/features/profile/components/ProfileTabEmptyState";
import { DiaryRow } from "@/features/profile/components/diary/DiaryRow";
import { DiaryRowSkeleton } from "@/features/profile/components/diary/DiaryRowSkeleton";
import { toDiaryMonths, toDiaryRows } from "@/features/profile/components/diary/diary-model";
import {
  mediaShelfOptions,
  toMediaShelfType,
  type MediaShelfFilter,
} from "@/features/profile/components/media-shelf-filter";
import { DiaryMilestones } from "@/features/profile/components/milestones/DiaryMilestones";
import { useIsOwnProfile, useUserDiary, useUserProfile } from "@/features/profile/hooks/useProfile";
import { useLocale } from "@/features/locale/useLocale";
import { formatNumber } from "@/lib/format-locale";

type ProfileDiaryPageProps = {
  username: string;
};

export const ProfileDiaryPage = ({ username }: ProfileDiaryPageProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const [filter, setFilter] = useState<MediaShelfFilter>("all");
  const isOwner = useIsOwnProfile(username);
  const diaryQuery = useUserDiary(username);
  const stats = useUserProfile(username).data?.stats;
  const items = useMemo(() => diaryQuery.data?.pages.flat() ?? [], [diaryQuery.data]);

  const filteredItems = useMemo(() => {
    if (filter === "all") return items;
    const mediaType = toMediaShelfType(filter);
    return items.filter((item) => item.mediaType === mediaType);
  }, [items, filter]);

  const itemCount =
    filter === "movie"
      ? (stats?.movieEntryCount ?? filteredItems.length)
      : filter === "serial"
        ? (stats?.serialEntryCount ?? filteredItems.length)
        : stats
          ? stats.movieEntryCount + (stats.serialEntryCount ?? 0)
          : filteredItems.length;

  const rows = useMemo(() => toDiaryRows(filteredItems, locale), [filteredItems, locale]);
  const months = useMemo(
    () => toDiaryMonths(rows, Boolean(diaryQuery.hasNextPage), locale),
    [rows, diaryQuery.hasNextPage, locale],
  );
  const totalLogs = stats
    ? (stats.movieEntryCount ?? 0) + (stats.serialEntryCount ?? 0)
    : items.length;

  return (
    <>
      {!diaryQuery.isPending && !diaryQuery.isError && items.length > 0 ? (
        <p className="body-s mb-4 text-muted-foreground">
          {filter === "all"
            ? t("profile.diary.showingAll", { formatted: formatNumber(itemCount) })
            : t("profile.diary.showing", { formatted: formatNumber(itemCount) })}
          {" · "}
          <SentenceSelect
            value={filter}
            options={mediaShelfOptions()}
            onChange={setFilter}
            ariaLabel={t("profile.diary.filterAria")}
          />
          {"."}
        </p>
      ) : null}

      {diaryQuery.isPending ? (
        <LoadingRegion label={t("profile.diary.loading")}>
          {Array.from({ length: 6 }, (_, index) => (
            <DiaryRowSkeleton key={index} />
          ))}
        </LoadingRegion>
      ) : null}

      {diaryQuery.isError ? (
        <div className=" border border-border/60 bg-card/30 p-4 text-sm text-destructive">
          {t("profile.diary.loadError")}
        </div>
      ) : null}

      {!diaryQuery.isPending && !diaryQuery.isError && items.length === 0 ? (
        <ProfileTabEmptyState
          isOwner={isOwner}
          visitorText={t("profile.diary.emptyVisitor", { username })}
          ownerAction={{ label: t("profile.diary.emptyOwnerAction"), to: "/movies" }}
          ownerText={t("profile.diary.emptyOwnerText")}
        />
      ) : null}

      {!diaryQuery.isPending && !diaryQuery.isError && items.length > 0 && rows.length === 0 ? (
        <p className="body-s py-6 text-center text-muted-foreground">
          {t("profile.diary.noFiltered", {
            kind:
              filter === "movie"
                ? t("profile.diary.noFilteredKinds.films")
                : t("profile.diary.noFilteredKinds.series"),
          })}
        </p>
      ) : null}

      {!diaryQuery.isPending && !diaryQuery.isError && items.length > 0 ? (
        <DiaryMilestones items={items} totalLogs={totalLogs} />
      ) : null}

      {months.map((month) => (
        <section key={month.key} aria-label={month.label} className="mb-4">
          <div className="slate mono-meta uppercase">
            <span>{month.label}</span>
            {month.count !== null ? (
              <span>{t("profile.diary.monthCount", { formatted: formatNumber(month.count) })}</span>
            ) : null}
          </div>
          {month.rows.map((row) => (
            <DiaryRow key={row.id} row={row} username={username} isOwner={isOwner} />
          ))}
        </section>
      ))}

      {diaryQuery.hasNextPage ? (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            disabled={diaryQuery.isFetchingNextPage}
            onClick={() => { void diaryQuery.fetchNextPage(); }}
            className="mono-meta rounded-[3px] border border-[color:var(--line)] px-4 py-2 uppercase text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {diaryQuery.isFetchingNextPage ? t("profile.diary.loadingOlder") : t("profile.diary.loadOlder")}
          </button>
        </div>
      ) : null}
    </>
  );
};
