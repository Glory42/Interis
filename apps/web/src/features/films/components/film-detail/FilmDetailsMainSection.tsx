import { useTranslation } from "react-i18next";
import type { FilmDetailResponse } from "@/features/films/api";
import { FILM_MODULE_STYLES } from "@/features/media/styles";
import {
  MediaDetailsMainSection,
  type MediaFactRow,
} from "@/features/media/detail/MediaDetailsMainSection";
import { formatMoneyLabel } from "@/features/films/components/film-detail/utils";
import type { ReactNode } from "react";
import { formatRuntimeLabel } from "@/features/films/components/utils";
import { getPosterUrl } from "@/features/media/tmdb-images";
import { MediaFollowingPanel } from "@/features/media/following/components/MediaFollowingPanel";
import { formatNumber } from "@/lib/format-locale";

type FilmDetailsMainSectionProps = {
  detail: FilmDetailResponse;
  actionsSlot?: ReactNode;
};

const oneDecimal = (value: number): string =>
  formatNumber(value, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

// Language and country sit on the hero slate; money rounds out the credits.
const buildFactRows = (
  detail: FilmDetailResponse,
  budgetBoxOfficeLabel: string,
): MediaFactRow[] => {
  const budget = formatMoneyLabel(detail.movie.budget);
  const boxOffice = formatMoneyLabel(detail.movie.revenue);

  return [
    {
      label: budgetBoxOfficeLabel,
      value: budget || boxOffice ? `${budget ?? "—"} / ${boxOffice ?? "—"}` : null,
    },
  ];
};

export const FilmDetailsMainSection = ({ detail, actionsSlot }: FilmDetailsMainSectionProps) => {
  const { t } = useTranslation();
  const movie = detail.movie;
  const communityRatingLabel =
    detail.ratingBreakdown.averageRating !== null
      ? oneDecimal(detail.ratingBreakdown.averageRating)
      : "--";
  const tmdbRatingLabel = movie.globalRating !== null ? oneDecimal(movie.globalRating) : "--";

  return (
    <MediaDetailsMainSection
      moduleStyles={FILM_MODULE_STYLES}
      title={movie.title}
      tagline={movie.tagline}
      genres={movie.genres}
      creditRoleLabel={t("films.detail.directedBy")}
      creditPeople={movie.directors}
      communityRatingLabel={communityRatingLabel}
      logsCount={detail.logsCount}
      tmdbRatingLabel={tmdbRatingLabel}
      overview={movie.overview ?? ""}
      overviewFallback={t("films.detail.overviewFallback")}
      cast={movie.cast}
      factRows={buildFactRows(detail, t("films.detail.budgetBoxOffice"))}
      ratingBuckets={detail.ratingBreakdown.buckets}
      posterUrl={movie.posterPath ? getPosterUrl(movie.posterPath) : null}
      runtimeLabel={formatRuntimeLabel(movie.runtime)}
      actionsSlot={actionsSlot}
      followingSlot={<MediaFollowingPanel kind="film" tmdbId={movie.tmdbId} />}
    />
  );
};
