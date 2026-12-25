import { useTranslation } from "react-i18next";
import { MediaDetailSkeleton } from "@/components/ui/PageSkeletons";
import { MediaDetailStatusPanel } from "@/features/media/detail/MediaDetailStatusPanel";
import type { MediaKind } from "@/features/media/media-cache";
import { FILM_MODULE_STYLES, SERIES_MODULE_STYLES } from "@/features/media/styles";

type MediaDetailFallbackProps = {
  kind: MediaKind;
  isValidId: boolean;
  isPending: boolean;
};

// What a detail page shows instead of the title: a bad id, the load, or a failed load.
export const MediaDetailFallback = ({ kind, isValidId, isPending }: MediaDetailFallbackProps) => {
  const { t } = useTranslation();
  const moduleStyles = kind === "film" ? FILM_MODULE_STYLES : SERIES_MODULE_STYLES;
  const noun = kind === "film" ? t("media.nouns.movie") : t("media.nouns.series");

  if (!isValidId) {
    return (
      <MediaDetailStatusPanel
        message={t("mediaDetail.fallback.invalidId", { noun })}
        moduleStyles={moduleStyles}
      />
    );
  }
  if (isPending) {
    return (
      <MediaDetailSkeleton
        label={
          kind === "film"
            ? t("mediaDetail.fallback.loadingFilm")
            : t("mediaDetail.fallback.loadingShow")
        }
      />
    );
  }
  return (
    <MediaDetailStatusPanel
      message={t("mediaDetail.fallback.loadError", { noun })}
      moduleStyles={moduleStyles}
    />
  );
};
