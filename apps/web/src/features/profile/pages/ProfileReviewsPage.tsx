import { useTranslation } from "react-i18next";
import { LoadingRegion, TitleRowsSkeleton } from "@/components/ui/PageSkeletons";
import { useMemo, useState } from "react";
import { SentenceSelect } from "@/components/ui/SentenceSelect";
import { ProfileTabEmptyState } from "@/features/profile/components/ProfileTabEmptyState";
import { ProfileReviewRow } from "@/features/profile/components/ProfileReviewRow";
import {
  mediaShelfOptions,
  toMediaShelfType,
  type MediaShelfFilter,
} from "@/features/profile/components/media-shelf-filter";
import { useIsOwnProfile, useUserProfile, useUserReviews } from "@/features/profile/hooks/useProfile";
import { formatNumber } from "@/lib/format-locale";

type ProfileReviewsPageProps = {
  username: string;
};

export const ProfileReviewsPage = ({ username }: ProfileReviewsPageProps) => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<MediaShelfFilter>("all");
  const reviewsQuery = useUserReviews(username);
  const isOwner = useIsOwnProfile(username);
  const reviews = useMemo(() => reviewsQuery.data?.pages.flat() ?? [], [reviewsQuery.data]);
  // The profile (already loaded by the layout) carries the real total, not just this page.
  const totalReviews = useUserProfile(username).data?.stats?.reviewCount;

  const filteredReviews = useMemo(() => {
    if (filter === "all") return reviews;
    const mediaType = toMediaShelfType(filter);
    return reviews.filter((review) => review.mediaType === mediaType);
  }, [reviews, filter]);

  return (
    <>
      {reviewsQuery.isPending ? (
        <LoadingRegion label={t("profile.reviews.loading")}>
          <TitleRowsSkeleton count={4} />
        </LoadingRegion>
      ) : null}

      {reviewsQuery.isError ? (
        <p className="body-s text-[color:var(--danger)]">{t("profile.reviews.loadError")}</p>
      ) : null}

      {!reviewsQuery.isPending && !reviewsQuery.isError && reviews.length === 0 ? (
        <ProfileTabEmptyState
          isOwner={isOwner}
          visitorText={t("profile.reviews.empty")}
          ownerAction={{ label: t("profile.reviews.emptyAction"), to: "/movies" }}
        />
      ) : null}

      {reviews.length > 0 ? (
        <section aria-label={t("profile.reviews.sectionAria")}>
          <p className="body-s mb-4 text-muted-foreground">
            {filter === "all"
              ? t("profile.reviews.showingAll", {
                  formatted: formatNumber(totalReviews ?? reviews.length),
                })
              : t("profile.reviews.showing", {
                  formatted: formatNumber(filteredReviews.length),
                })}
            {" · "}
            <SentenceSelect
              value={filter}
              options={mediaShelfOptions()}
              onChange={setFilter}
              ariaLabel={t("profile.reviews.filterAria")}
            />
            {"."}
          </p>

          {filteredReviews.length === 0 ? (
            <p className="body-s text-muted-foreground">
              {t("profile.reviews.noFiltered", {
                kind: t(filter === "movie" ? "profile.reviews.filteredKinds.film" : "profile.reviews.filteredKinds.series"),
              })}
            </p>
          ) : (
            filteredReviews.map((entry) => (
              <ProfileReviewRow key={entry.id} review={entry} username={username} />
            ))
          )}
        </section>
      ) : null}

      {reviewsQuery.hasNextPage ? (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            disabled={reviewsQuery.isFetchingNextPage}
            onClick={() => { void reviewsQuery.fetchNextPage(); }}
            className="rounded-full border border-border/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {reviewsQuery.isFetchingNextPage ? t("profile.common.loadingMore") : t("profile.common.loadMore")}
          </button>
        </div>
      ) : null}
    </>
  );
};
