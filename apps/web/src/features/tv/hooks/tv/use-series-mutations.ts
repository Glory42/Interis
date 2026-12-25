import { useTranslation } from "react-i18next";
import { updateSeriesInteraction, type UpdateSeriesInteractionInput } from "@/features/tv/api";
import { useMediaMutation } from "@/features/media/use-media-mutation";

export const useUpdateSeriesInteraction = (tmdbId: number) => {
  const { t } = useTranslation();
  return useMediaMutation({
    errorToast: t("tv.toasts.seriesError"),
    mutationFn: (input: UpdateSeriesInteractionInput) => updateSeriesInteraction(tmdbId, input),
    event: (input) => ({ type: "interaction-changed", kind: "tv", tmdbId, input }),
  });
};
