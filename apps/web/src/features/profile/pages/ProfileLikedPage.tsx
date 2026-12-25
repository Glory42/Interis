import { LoadingRegion, TitleRowsSkeleton } from "@/components/ui/PageSkeletons";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ProfileTabEmptyState } from "@/features/profile/components/ProfileTabEmptyState";
import { LikedMediaGrid, type MediaFilter } from "@/features/profile/components/LikedMediaGrid";
import { LikedListCard } from "@/features/profile/components/LikedListCard";
import { LikedReviewCard } from "@/features/profile/components/LikedReviewCard";
import { ProfileMediaGridSkeleton } from "@/features/profile/components/ProfileMediaGridSkeleton";
import {
  mediaShelfCount,
  mediaShelfOptions,
  toMediaShelfType,
} from "@/features/profile/components/media-shelf-filter";
import { SentenceSelect, type SentenceOption } from "@/components/ui/SentenceSelect";
import {
  useUserLikedFilms,
  useUserLikedLists,
  useUserLikedReviews,
  useIsOwnProfile,
} from "@/features/profile/hooks/useProfile";
import { formatNumber } from "@/lib/format-locale";

type LikedTab = "medias" | "reviews" | "lists";
type ListFilter = "all" | "movie" | "serial" | "mixed";

const reviewKindKeys = {
  all: "profile.liked.filterKinds.reviewsAll",
  movie: "profile.liked.filterKinds.reviewsMovie",
  serial: "profile.liked.filterKinds.reviewsSerial",
} as const;

const listKindKeys = {
  all: "profile.liked.filterKinds.listsAll",
  movie: "profile.liked.filterKinds.listsMovie",
  serial: "profile.liked.filterKinds.listsSerial",
  mixed: "profile.liked.filterKinds.listsMixed",
} as const;

type ProfileLikedPageProps = {
  username: string;
};

export const ProfileLikedPage = ({ username }: ProfileLikedPageProps) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<LikedTab>("medias");
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
  const [reviewFilter, setReviewFilter] = useState<MediaFilter>("all");
  const [listFilter, setListFilter] = useState<ListFilter>("all");

  const topTabs: Array<SentenceOption<LikedTab>> = [
    { value: "medias", word: t("profile.liked.tabs.titlesWord"), label: t("profile.liked.tabs.titlesLabel") },
    { value: "reviews", word: t("profile.liked.tabs.reviewsWord"), label: t("profile.liked.tabs.reviewsLabel") },
    { value: "lists", word: t("profile.liked.tabs.listsWord"), label: t("profile.liked.tabs.listsLabel") },
  ];
  const listSubFilters: Array<SentenceOption<ListFilter>> = [
    { value: "all", word: t("profile.liked.listSubFilters.allWord"), label: t("profile.liked.listSubFilters.allLabel") },
    { value: "movie", word: t("profile.liked.listSubFilters.movieWord"), label: t("profile.liked.listSubFilters.movieLabel") },
    { value: "serial", word: t("profile.liked.listSubFilters.serialWord"), label: t("profile.liked.listSubFilters.serialLabel") },
    { value: "mixed", word: t("profile.liked.listSubFilters.mixedWord"), label: t("profile.liked.listSubFilters.mixedLabel") },
  ];

  const mediasQuery = useUserLikedFilms(username, toMediaShelfType(mediaFilter));
  const isOwner = useIsOwnProfile(username);
  const reviewsQuery = useUserLikedReviews(username);
  const listsQuery = useUserLikedLists(username);

  const mediaItems = mediasQuery.data?.items ?? [];
  const mediaCounts = mediasQuery.data?.counts ?? { movie: 0, tv: 0 };
  const mediaTotal = mediaShelfCount("all", mediaCounts);
  const mediaSubFilters = mediaShelfOptions(mediaCounts);
  const reviewSubFilters = mediaShelfOptions();
  const reviewItems = useMemo(
    () => reviewsQuery.data?.pages.flat() ?? [],
    [reviewsQuery.data],
  );
  const listItems = useMemo(
    () => listsQuery.data?.pages.flat() ?? [],
    [listsQuery.data],
  );

  const filteredReviews = useMemo(() => {
    if (reviewFilter === "all") return reviewItems;
    if (reviewFilter === "movie") return reviewItems.filter((r) => r.mediaType === "movie");
    return reviewItems.filter((r) => r.mediaType === "tv");
  }, [reviewItems, reviewFilter]);

  const filteredLists = useMemo(() => {
    if (listFilter === "all") return listItems;
    if (listFilter === "mixed") return listItems.filter((l) => !l.derivedType || l.derivedType === "mixed");
    return listItems.filter((l) => l.derivedType === listFilter);
  }, [listItems, listFilter]);

  const countByTab: Record<LikedTab, number | undefined> = {
    medias: mediasQuery.isPending ? undefined : mediaShelfCount(mediaFilter, mediaCounts),
    reviews: reviewsQuery.isPending ? undefined : filteredReviews.length,
    lists: listsQuery.isPending ? undefined : filteredLists.length,
  };

  const activeSubFilters =
    activeTab === "medias"
      ? <SentenceSelect value={mediaFilter} options={mediaSubFilters} onChange={setMediaFilter} />
      : activeTab === "reviews"
        ? <SentenceSelect value={reviewFilter} options={reviewSubFilters} onChange={setReviewFilter} />
        : <SentenceSelect value={listFilter} options={listSubFilters} onChange={setListFilter} />;

  const activeCount = countByTab[activeTab];

  return (
    <div>
      <p className="body-s mb-4 text-muted-foreground">
        {activeCount !== undefined
          ? `${t("profile.liked.showingWithCount", { formatted: formatNumber(activeCount) })} `
          : `${t("profile.liked.showing")} `}
        <SentenceSelect value={activeTab} options={topTabs} onChange={setActiveTab} />
        {" · "}
        {activeSubFilters}
        {"."}
      </p>

      {activeTab === "medias" ? (
        <>
          {mediasQuery.isPending ? (
            <ProfileMediaGridSkeleton label={t("profile.liked.loadingTitles")} />
          ) : mediasQuery.isError ? (
            <div className="rounded-lg border border-border/60 bg-card/30 p-4 text-sm text-destructive">
              {t("profile.liked.mediaError")}
            </div>
          ) : mediaTotal === 0 ? (
            <ProfileTabEmptyState
              isOwner={isOwner}
              visitorText={t("profile.liked.noLikes")}
              ownerText={t("profile.liked.noLikesOwner")}
            />
          ) : (
            <LikedMediaGrid items={mediaItems} filter={mediaFilter} />
          )}

          {mediasQuery.hasNextPage ? (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                disabled={mediasQuery.isFetchingNextPage}
                onClick={() => { void mediasQuery.fetchNextPage(); }}
                className="rounded-full border border-border/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mediasQuery.isFetchingNextPage ? t("profile.common.loadingMore") : t("profile.common.loadMore")}
              </button>
            </div>
          ) : null}
        </>
      ) : null}

      {activeTab === "reviews" ? (
        <>
          {reviewsQuery.isPending ? (
            <LoadingRegion label={t("profile.liked.loadingReviews")}>
              <TitleRowsSkeleton count={3} />
            </LoadingRegion>
          ) : reviewsQuery.isError ? (
            <div className="rounded-lg border border-border/60 bg-card/30 p-4 text-sm text-destructive">
              {t("profile.liked.reviewsError")}
            </div>
          ) : reviewItems.length === 0 ? (
            <ProfileTabEmptyState isOwner={isOwner} visitorText={t("profile.liked.noLikedReviews")} />
          ) : filteredReviews.length === 0 ? (
            <div className="border px-3 py-2 text-xs shell-border shell-muted surface">
              {t("profile.liked.noFilteredLiked", {
                kind: t(reviewKindKeys[reviewFilter]),
              })}
            </div>
          ) : (
            <div>
              {filteredReviews.map((review) => (
                <LikedReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}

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
      ) : null}

      {activeTab === "lists" ? (
        <>
          {listsQuery.isPending ? (
            <LoadingRegion label={t("profile.liked.loadingLists")}>
              <TitleRowsSkeleton count={3} />
            </LoadingRegion>
          ) : listsQuery.isError ? (
            <div className="rounded-lg border border-border/60 bg-card/30 p-4 text-sm text-destructive">
              {t("profile.liked.listsError")}
            </div>
          ) : listItems.length === 0 ? (
            <ProfileTabEmptyState isOwner={isOwner} visitorText={t("profile.liked.noLikedLists")} />
          ) : filteredLists.length === 0 ? (
            <div className="border px-3 py-2 text-xs shell-border shell-muted surface">
              {t("profile.liked.noFilteredLiked", {
                kind: t(listKindKeys[listFilter]),
              })}
            </div>
          ) : (
            <div>
              {filteredLists.map((list) => (
                <LikedListCard key={list.id} list={list} />
              ))}
            </div>
          )}

          {listsQuery.hasNextPage ? (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                disabled={listsQuery.isFetchingNextPage}
                onClick={() => { void listsQuery.fetchNextPage(); }}
                className="rounded-full border border-border/70 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
              >
                {listsQuery.isFetchingNextPage ? t("profile.common.loadingMore") : t("profile.common.loadMore")}
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
};
