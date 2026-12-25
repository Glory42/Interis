import { useTranslation } from "react-i18next";
import { Link } from "@tanstack/react-router";
import { CreditsList } from "@/components/film/CreditsList";
import type { ReviewDetail } from "@/features/reviews/api";
import { formatReviewDayLabel } from "@/features/reviews/components/profile-review-detail/utils";
import { formatNumber } from "@/lib/format-locale";

// The review's facts as one credits block, plus the way to the title itself.
export const ProfileReviewSidebar = ({ detail }: { detail: ReviewDetail }) => {
  const { t } = useTranslation();
  const isTv = detail.mediaType === "tv";
  const reviewedLabel = formatReviewDayLabel(detail.createdAt);
  return (
    <aside className="space-y-3.5 lg:sticky lg:top-6">
      <section aria-label={t("reviews.detail.sidebar.creditsAria")} className="surface-card p-4 sm:p-[17px]">
        <p className="kicker text-muted-foreground">{t("reviews.detail.sidebar.heading")}</p>
        <CreditsList
          className="mt-2"
          rows={[
            { label: t("reviews.detail.sidebar.reviewed"), value: reviewedLabel },
            {
              label: t("reviews.detail.sidebar.rating"),
              value:
                detail.rating !== null
                  ? t("reviews.detail.sidebar.ratingValue", {
                      rating: formatNumber(detail.rating),
                    })
                  : null,
            },
            {
              label: t("reviews.detail.sidebar.likes"),
              value: formatNumber(detail.engagement.likeCount),
            },
            {
              label: t("reviews.detail.sidebar.comments"),
              value: formatNumber(detail.engagement.commentCount),
            },
          ]}
        />
      </section>

      <Link
        to={isTv ? "/serials/$tmdbId" : "/movies/$tmdbId"}
        params={{ tmdbId: String(detail.media.tmdbId) }}
        className="mono-meta inline-flex items-center gap-2 px-0.5 uppercase text-muted-foreground hover:text-foreground"
        viewTransition
      >
        {isTv ? t("reviews.detail.sidebar.openSeries") : t("reviews.detail.sidebar.openFilm")}
      </Link>
    </aside>
  );
};
