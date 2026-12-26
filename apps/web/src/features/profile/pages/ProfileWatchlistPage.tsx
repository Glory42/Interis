import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ProfileMediaInteractionGridSection } from "@/features/profile/components/ProfileMediaInteractionGridSection";
import {
  toMediaShelfType,
  type MediaShelfFilter,
} from "@/features/profile/components/media-shelf-filter";
import { useIsOwnProfile, useUserWatchlist } from "@/features/profile/hooks/useProfile";

type ProfileWatchlistPageProps = {
  username: string;
};

export const ProfileWatchlistPage = ({
  username,
}: ProfileWatchlistPageProps) => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<MediaShelfFilter>("all");
  const watchlistQuery = useUserWatchlist(username, toMediaShelfType(filter));
  const isOwner = useIsOwnProfile(username);

  return (
    <ProfileMediaInteractionGridSection
      errorLabel={t("profile.watchlist.loadError")}
      sentenceSuffix={t("profile.watchlist.sentenceSuffix")}
      interactionVerb={t("profile.mediaGrid.addedVerb")}
      isOwner={isOwner}
      emptyState={{
        visitorText: t("profile.watchlist.empty"),
        ownerText: t("profile.watchlist.emptyOwner"),
        ownerAction: { label: t("profile.watchlist.emptyAction"), to: "/movies" },
      }}
      isPending={watchlistQuery.isPending}
      isError={watchlistQuery.isError}
      items={watchlistQuery.data?.items ?? []}
      counts={watchlistQuery.data?.counts ?? { movie: 0, tv: 0 }}
      activeFilter={filter}
      onFilterChange={setFilter}
      hasMore={Boolean(watchlistQuery.hasNextPage)}
      isLoadingMore={watchlistQuery.isFetchingNextPage}
      onLoadMore={() => { void watchlistQuery.fetchNextPage(); }}
    />
  );
};
