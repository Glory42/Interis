import { useTranslation } from "react-i18next";
import type { UserInteractionFilm } from "@/features/profile/api";
import { MediaPosterGridItem } from "@/features/profile/components/MediaPosterGridItem";
import { PROFILE_MEDIA_GRID_CLASSES } from "@/features/profile/components/ProfileMediaGridSkeleton";
import type { MediaShelfFilter } from "@/features/profile/components/media-shelf-filter";

export type MediaFilter = MediaShelfFilter;

const filterKindKeys = {
  all: "profile.liked.filterKinds.mediaAll",
  movie: "profile.liked.filterKinds.mediaMovie",
  serial: "profile.liked.filterKinds.mediaSerial",
} as const;

// Items arrive already filtered by the server; `filter` only words the empty state.
export const LikedMediaGrid = ({
  items,
  filter,
}: {
  items: UserInteractionFilm[];
  filter: MediaFilter;
}) => {
  const { t } = useTranslation();

  if (items.length === 0) {
    return (
      <div className="border px-3 py-2 text-xs shell-border shell-muted surface">
        {t("profile.liked.noFilteredLiked", { kind: t(filterKindKeys[filter]) })}
      </div>
    );
  }

  return (
    <div className={PROFILE_MEDIA_GRID_CLASSES}>
      {items.map((item) => (
        <MediaPosterGridItem
          key={`media-${item.mediaType}-${item.tmdbId}`}
          item={item}
          interactionVerb={t("profile.mediaGrid.likedVerb")}
        />
      ))}
    </div>
  );
};
