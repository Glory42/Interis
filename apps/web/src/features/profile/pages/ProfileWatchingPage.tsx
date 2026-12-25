import { useTranslation } from "react-i18next";
import { ProfileTabEmptyState } from "@/features/profile/components/ProfileTabEmptyState";
import { ProfileMediaGridSkeleton } from "@/features/profile/components/ProfileMediaGridSkeleton";
import { ProfileWatchingRow } from "@/features/profile/components/ProfileWatchingRow";
import { useIsOwnProfile, useUserCurrentlyWatching } from "@/features/profile/hooks/useProfile";
import { formatNumber } from "@/lib/format-locale";

type ProfileWatchingPageProps = {
  username: string;
};

export const ProfileWatchingPage = ({ username }: ProfileWatchingPageProps) => {
  const { t } = useTranslation();
  const currentlyWatchingQuery = useUserCurrentlyWatching(username);
  const isOwner = useIsOwnProfile(username);
  const items = currentlyWatchingQuery.data ?? [];

  return (
    <>
      {currentlyWatchingQuery.isPending ? (
        <ProfileMediaGridSkeleton label={t("profile.watching.loading")} />
      ) : null}

      {currentlyWatchingQuery.isError ? (
        <p className="body-s text-[color:var(--danger)]">{t("profile.watching.loadError")}</p>
      ) : null}

      {!currentlyWatchingQuery.isPending &&
      !currentlyWatchingQuery.isError &&
      items.length === 0 ? (
        <ProfileTabEmptyState
          isOwner={isOwner}
          visitorText={t("profile.watching.empty")}
          ownerAction={{ label: t("profile.watching.emptyAction"), to: "/serials" }}
        />
      ) : null}

      {!currentlyWatchingQuery.isPending &&
      !currentlyWatchingQuery.isError &&
      items.length > 0 ? (
        <section aria-label={t("profile.watching.sectionAria")}>
          <p className="body-s mb-4 text-muted-foreground">
            {t("profile.watching.showing", { formatted: formatNumber(items.length) })}
          </p>
          {items.map((item) => (
            <ProfileWatchingRow key={`watching-${item.tmdbId}`} series={item} isOwner={isOwner} />
          ))}
        </section>
      ) : null}
    </>
  );
};
