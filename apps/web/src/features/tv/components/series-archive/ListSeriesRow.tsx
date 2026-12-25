import { Link } from "@tanstack/react-router";
import { BookText, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { RatingGlyph } from "@/components/film/rating/RatingGlyph";
import type { SeriesArchiveItem } from "@/features/tv/api";
import { SERIES_MODULE_STYLES } from "@/features/tv/components/series-archive/constants";
import {
  getCreatorYearLine,
  getRating,
  getRoundedStars,
} from "@/features/tv/components/series-archive/utils";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format-locale";
import { getPosterUrl } from "@/features/media/tmdb-images";
import type { ArchiveRatingSource } from "@/features/media/types";

type ListSeriesRowProps = {
  series: SeriesArchiveItem;
  rank: number;
  ratingSource: ArchiveRatingSource;
};

export const ListSeriesRow = ({
  series,
  rank,
  ratingSource,
}: ListSeriesRowProps) => {
  const { t } = useTranslation();
  const rating = getRating(series, ratingSource);
  const roundedStars = getRoundedStars(rating);
  const ratingLabel =
    rating !== null
      ? formatNumber(rating, {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        })
      : null;

  return (
    <Link
      to="/serials/$tmdbId"
      params={{ tmdbId: String(series.tmdbId) }}
      className="group flex items-center gap-3 rounded-xl border px-3 py-3 transition-colors"
      style={{
        borderColor: SERIES_MODULE_STYLES.border,
        background: SERIES_MODULE_STYLES.panel,
      }}
      viewTransition
    >
      <span
        className="w-6 shrink-0 text-right font-mono text-[10px]"
        style={{ color: SERIES_MODULE_STYLES.faint }}
      >
        {rank}
      </span>

      <img
        src={getPosterUrl(series.posterPath)}
        alt={t("tv.media.posterAlt", { title: series.title })}
        className="h-14 w-10 shrink-0 rounded-md object-cover"
        loading="lazy"
      />

      <div className="min-w-0 flex-1">
        <h3
          className="line-clamp-1 font-mono text-xs font-bold"
          style={{ color: SERIES_MODULE_STYLES.text }}
        >
          {series.title}
        </h3>
        <p
          className="line-clamp-1 font-mono text-[10px]"
          style={{ color: SERIES_MODULE_STYLES.muted }}
        >
          {getCreatorYearLine(series)}
        </p>
      </div>

      <div className="hidden items-center gap-2 sm:flex">
        <span
          className="inline-flex items-center gap-0.5"
          style={{ color: SERIES_MODULE_STYLES.accent }}
        >
          {Array.from({ length: 10 }).map((_, index) => (
            <RatingGlyph
              key={`serial-archive-list-star-${series.tmdbId}-${index}`}
              className={cn(
                "h-2.5 w-2.5",
                index < roundedStars ? "fill-current" : "opacity-35",
              )}
            />
          ))}
        </span>
        <span className="font-mono text-[10px]" style={{ color: SERIES_MODULE_STYLES.faint }}>
          {ratingLabel !== null
            ? ratingSource === "tmdb"
              ? t("tvArchive.tmdbRating", { rating: ratingLabel })
              : ratingLabel
            : t("tvArchive.noRating")}
        </span>
      </div>

      <span
        className="inline-flex items-center gap-1 font-mono text-[10px]"
        style={{ color: SERIES_MODULE_STYLES.faint }}
      >
        <BookText className="h-3 w-3" />
        {formatNumber(series.logCount)}
      </span>

      <ChevronRight className="h-3.5 w-3.5" style={{ color: SERIES_MODULE_STYLES.faint }} />
    </Link>
  );
};
