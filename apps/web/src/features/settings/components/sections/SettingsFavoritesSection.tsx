import { useTranslation } from "react-i18next";
import { Film, Tv } from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { LoadingRegion } from "@/components/ui/PageSkeletons";
import { useProfileSettingsDraft } from "@/features/settings/components/profile/ProfileSettingsDraftContext";
import { FavoritesPickerDialogs } from "./favorites/FavoritesPickerDialogs";
import { TopPickSlots } from "./favorites/TopPickSlots";
import { formatNumber } from "@/lib/format-locale";

export const SettingsFavoritesSection = () => {
  const { t } = useTranslation();
  const { topPicks, isSaving } = useProfileSettingsDraft();

  const groups = [
    {
      category: "movie" as const,
      label: t("settings.profile.favorites.movies"),
      Icon: Film,
      slots: topPicks.movieSlots,
      count: topPicks.selectedMovieCount,
    },
    {
      category: "serial" as const,
      label: t("settings.profile.favorites.tv"),
      Icon: Tv,
      slots: topPicks.serialSlots,
      count: topPicks.selectedSerialCount,
    },
  ];

  return (
    <section id="top-4" aria-label={t("settings.profile.favorites.aria")} className="min-w-0 scroll-mt-20">
      {topPicks.topPicksQuery.isPending ? (
        <LoadingRegion label={t("settings.profile.favorites.loading")} className="grid grid-cols-4 gap-2.5">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} shape="poster" className="rounded-[3px]" />
          ))}
        </LoadingRegion>
      ) : topPicks.topPicksQuery.isError ? (
        <p className="text-xs text-[color:var(--danger)]">{t("settings.profile.favorites.loadError")}</p>
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map((group) => {
            const Icon = group.Icon;
            return (
              <section key={group.category} className="min-w-0">
                <div className="mb-3 flex items-baseline justify-between gap-2">
                  <h3 className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.09em] text-foreground uppercase">
                    <Icon aria-hidden className="size-3 text-primary opacity-80" />
                    {group.label}
                  </h3>
                  <span className="font-mono text-[9px] text-muted-foreground">
                    {t("settings.profile.favorites.count", { formatted: formatNumber(group.count) })}
                  </span>
                </div>
                <TopPickSlots
                  category={group.category}
                  slots={group.slots}
                  isBusy={topPicks.isBusy || isSaving}
                  onPick={topPicks.openPickerForSlot}
                  onMove={topPicks.moveSlot}
                  onRemove={topPicks.handleClearSlot}
                />
              </section>
            );
          })}
        </div>
      )}

      {topPicks.pickError ? (
        <p role="alert" className="mt-4 text-xs text-[color:var(--danger)]">
          {topPicks.pickError}
        </p>
      ) : null}

      <FavoritesPickerDialogs
        pickerTarget={topPicks.pickerTarget}
        searchQuery={topPicks.searchQuery}
        isSelectingMovie={topPicks.isSelectingMovie}
        isSelectingSeries={topPicks.isSelectingSeries}
        onClose={topPicks.closePicker}
        onQueryChange={topPicks.setSearchQuery}
        onSelectMovie={(movie) => {
          void topPicks.handleSelectMovie(movie);
        }}
        onSelectSeries={(series) => {
          void topPicks.handleSelectSeries(series);
        }}
      />
    </section>
  );
};
