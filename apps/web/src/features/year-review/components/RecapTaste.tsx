import { useTranslation } from "react-i18next";
import { RankedBars } from "@/features/profile/components/stats/StatsCharts";
import type { YearReview } from "@/features/year-review/api";
import { formatCount, formatDecade } from "@/features/year-review/year-review-model";
import { RecapSection } from "./RecapBlocks";

const Ranked = ({ title, rows }: { title: string; rows: { label: string; count: number; slug?: string | null }[] }) =>
  rows.length > 0 ? (
    <div>
      <p className="kicker mb-2 text-muted-foreground">{title}</p>
      <RankedBars rows={rows} />
    </div>
  ) : null;

// What they watched: genres and decades (each title once), and directors of their Films.
export const RecapTaste = ({ review }: { review: YearReview }) => {
  const { t } = useTranslation();
  const genre = review.topGenres[0];
  const director = review.topDirectors[0];
  if (!genre && !director && review.decades.length === 0) return null;

  const title = genre
    ? genre.count === 1
      ? t("yearReview.taste.genreTitleOne", { genre: genre.genre })
      : t("yearReview.taste.genreTitleMany", {
          genre: genre.genre,
          titles: formatCount(genre.count),
        })
    : director
      ? t("yearReview.taste.directorTitle", { director: director.director })
      : t("yearReview.taste.fallbackTitle");

  return (
    <RecapSection label={t("yearReview.sections.taste")} year={review.year} title={title}>
      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <Ranked
          title={t("yearReview.taste.topGenres")}
          rows={review.topGenres.map((row) => ({ label: row.genre, count: row.count }))}
        />
        <Ranked
          title={t("yearReview.taste.topDirectors")}
          rows={review.topDirectors.map((row) => ({
            label: row.director,
            count: row.count,
            slug: row.slug,
          }))}
        />
        <Ranked
          title={t("yearReview.taste.decades")}
          rows={review.decades.map((row) => ({ label: formatDecade(row.decade), count: row.count }))}
        />
      </div>
    </RecapSection>
  );
};
