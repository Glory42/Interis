import type { SeriesDetailResponse } from "@/features/tv/api";
import type { MediaFactRow } from "@/features/media/detail/MediaDetailsMainSection";
import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

// Runtime, language and network sit on the hero slate; these round out the credits.
export const buildSeriesFactRows = (
  detail: SeriesDetailResponse,
  firstAirDateLabel: string | null,
  lastAirDateLabel: string | null,
): MediaFactRow[] => {
  const series = detail.series;
  const seasons = series.numberOfSeasons ? formatNumber(series.numberOfSeasons) : null;
  const episodes = series.numberOfEpisodes ? formatNumber(series.numberOfEpisodes) : null;

  return [
    {
      label: translate("tvDetail.facts.seasonsEpisodes"),
      value: seasons || episodes ? `${seasons ?? "—"} / ${episodes ?? "—"}` : null,
    },
    { label: translate("tvDetail.facts.firstAired"), value: firstAirDateLabel },
    { label: translate("tvDetail.facts.lastAired"), value: series.inProduction ? null : lastAirDateLabel },
    { label: translate("tvDetail.facts.status"), value: series.status || null },
  ];
};
