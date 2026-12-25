import { useTranslation } from "react-i18next";
import type { SeriesDetailResponse, SeriesDetailReviewSort } from "@/features/tv/api";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { useSeriesReviewsLoadMore } from "@/features/tv/hooks/useTv";
import { MediaReviewsSection } from "@/features/media/detail/MediaReviewsSection";
import { useMediaFollowing } from "@/features/media/following/hooks/useMediaFollowing";
import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

type SeriesReviewsSectionProps = {
  tmdbId: number;
  reviewsSort: SeriesDetailReviewSort;
  onSortChange: (nextSort: SeriesDetailReviewSort) => void;
  reviews: SeriesDetailResponse["reviews"];
  reviewsLimit: number;
  reviewsHasMore: boolean;
};

const formatReviewContextLabel = (
  context: SeriesDetailResponse["reviews"][number]["context"],
): string | null => {
  if (!context) return null;
  if (context.episodeNumber !== null) {
    const episodeLabel = `S${context.seasonNumber}E${context.episodeNumber}`;
    return context.episodeName ? `${episodeLabel} · ${context.episodeName}` : episodeLabel;
  }
  return translate("tv.media.seasonFallback", {
    number: formatNumber(context.seasonNumber),
  });
};

export const SeriesReviewsSection = ({
  tmdbId,
  reviewsSort,
  onSortChange,
  reviews,
  reviewsLimit,
  reviewsHasMore,
}: SeriesReviewsSectionProps) => {
  const { t } = useTranslation();
  const { extraItems, loadMore, isLoading, hasMore } = useSeriesReviewsLoadMore(
    tmdbId,
    reviewsSort,
    reviewsLimit,
    reviewsHasMore,
  );
  const following = useMediaFollowing("tv", tmdbId);

  const contextByReviewId = new Map(
    [...reviews, ...extraItems].map((review) => [review.id, formatReviewContextLabel(review.context)]),
  );

  return (
    <MediaReviewsSection
      moduleStyles={SERIES_MODULE_STYLES}
      emptyMessage={t("tvDetail.reviewsEmpty")}
      reviewsSort={reviewsSort}
      showFollowingSort={(following.data?.summary.reviewCount ?? 0) > 0}
      onSortChange={onSortChange}
      reviews={reviews}
      extraItems={extraItems}
      isLoadingMore={isLoading}
      hasMore={hasMore}
      onLoadMore={() => void loadMore()}
      renderContextLabel={(review) => {
        const label = contextByReviewId.get(review.id);
        if (!label) {
          return undefined;
        }

        return (
          <span
            className="inline-flex items-center rounded-full border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em]"
            style={{
              borderColor: SERIES_MODULE_STYLES.borderSoft,
              color: SERIES_MODULE_STYLES.faint,
              background: SERIES_MODULE_STYLES.panelElevated,
            }}
          >
            {label}
          </span>
        );
      }}
    />
  );
};
