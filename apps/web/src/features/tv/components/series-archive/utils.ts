import type { SeriesArchiveItem } from "@/features/tv/api";
import type { ArchiveRatingSource } from "@/features/media/types";
import { translate } from "@/features/locale/i18n";

export const getFirstAirYearLabel = (series: SeriesArchiveItem): string => {
  if (series.firstAirYear !== null) {
    return String(series.firstAirYear);
  }

  if (series.firstAirDate && series.firstAirDate.length >= 4) {
    return series.firstAirDate.slice(0, 4);
  }

  return translate("tv.yearUnknown");
};

export const getCreatorYearLine = (series: SeriesArchiveItem): string => {
  const creator = series.creator ?? translate("tvArchive.unknownCreator");
  return translate("tvArchive.creatorYear", {
    creator,
    year: getFirstAirYearLabel(series),
  });
};

export const getRating = (
  series: SeriesArchiveItem,
  ratingSource: ArchiveRatingSource,
): number | null => {
  const ratingOutOfTen =
    ratingSource === "tmdb" ? series.tmdbRatingOutOfTen : series.avgRatingOutOfTen;

  return ratingOutOfTen;
};

export const getRoundedStars = (rating: number | null): number => {
  if (rating === null) {
    return 0;
  }

  return Math.max(0, Math.min(10, Math.round(rating)));
};

export const getSeriesStateLabel = (series: SeriesArchiveItem): string | null => {
  if (series.viewerFullyWatched) {
    return translate("tvArchive.states.watched");
  }

  if (series.viewerHasProgress) {
    return translate("tvArchive.states.watching");
  }

  if (series.viewerWatchlisted) {
    return translate("tvArchive.states.queued");
  }

  return null;
};
