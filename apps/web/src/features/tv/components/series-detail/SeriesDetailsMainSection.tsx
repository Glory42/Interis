import { useTranslation } from "react-i18next";
import type { SeriesDetailResponse } from "@/features/tv/api";
import { buildSeriesFactRows } from "@/features/tv/components/series-detail/facts";
import { MediaDetailsMainSection } from "@/features/media/detail/MediaDetailsMainSection";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { toDateLabel } from "@/features/tv/components/series-detail/utils";
import type { ReactNode } from "react";
import { formatEpisodeRuntimeLabel } from "@/features/tv/components/utils";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { MediaFollowingPanel } from "@/features/media/following/components/MediaFollowingPanel";
import { formatNumber } from "@/lib/format-locale";

type SeriesDetailsMainSectionProps = {
  detail: SeriesDetailResponse;
  actionsSlot?: ReactNode;
};

const formatRatingLabel = (value: number | null): string =>
  value !== null
    ? formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    : "--";

export const SeriesDetailsMainSection = ({
  detail,
  actionsSlot,
}: SeriesDetailsMainSectionProps) => {
  const { t } = useTranslation();
  const series = detail.series;

  const firstAirDateLabel = toDateLabel(series.firstAirDate);
  const lastAirDateLabel = toDateLabel(series.lastAirDate);

  const communityRatingLabel = formatRatingLabel(detail.ratingBreakdown.averageRating);
  const tmdbRatingLabel = formatRatingLabel(series.globalRating);

  const factRows = buildSeriesFactRows(detail, firstAirDateLabel, lastAirDateLabel);

  return (
    <MediaDetailsMainSection
      moduleStyles={SERIES_MODULE_STYLES}
      title={series.title}
      tagline={series.tagline}
      genres={series.genres}
      creditRoleLabel={t("tvDetail.createdBy")}
      creditPeople={series.creators}
      communityRatingLabel={communityRatingLabel}
      logsCount={detail.logsCount}
      tmdbRatingLabel={tmdbRatingLabel}
      overview={series.overview ?? ""}
      overviewFallback={t("tvDetail.overviewFallback")}
      cast={series.cast}
      factRows={factRows}
      ratingBuckets={detail.ratingBreakdown.buckets}
      posterUrl={series.posterPath ? getPosterUrl(series.posterPath) : null}
      runtimeLabel={formatEpisodeRuntimeLabel(series.episodeRuntime)}
      actionsSlot={actionsSlot}
      followingSlot={<MediaFollowingPanel kind="tv" tmdbId={series.tmdbId} />}
    />
  );
};
