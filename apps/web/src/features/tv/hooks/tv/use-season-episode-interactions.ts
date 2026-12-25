import { useTranslation } from "react-i18next";
import {
  markEpisodesWatchedThrough,
  updateEpisodeInteraction,
  updateSeasonInteraction,
} from "@/features/tv/api";
import type { SeasonInteractionInput } from "@/features/media/media-cache";
import { useMediaMutation } from "@/features/media/use-media-mutation";

export const useUpdateSeasonInteraction = (tmdbId: number) => {
  const { t } = useTranslation();
  return useMediaMutation({
    errorToast: t("tv.toasts.seasonError"),
    mutationFn: ({ seasonNumber, input }: { seasonNumber: number; input: SeasonInteractionInput }) =>
      updateSeasonInteraction(tmdbId, seasonNumber, input),
    event: ({ seasonNumber, input }) => ({ type: "season-interaction-changed", tmdbId, seasonNumber, input }),
  });
};

export const useUpdateEpisodeInteraction = (tmdbId: number, seasonNumber: number) => {
  const { t } = useTranslation();
  return useMediaMutation({
    errorToast: t("tv.toasts.episodeError"),
    mutationFn: ({ episodeNumber, input }: { episodeNumber: number; input: SeasonInteractionInput }) =>
      updateEpisodeInteraction(tmdbId, seasonNumber, episodeNumber, input),
    event: ({ episodeNumber, input }) => ({
      type: "episode-interaction-changed",
      tmdbId,
      seasonNumber,
      episodeNumber,
      input,
    }),
  });
};

export const useMarkWatchedThrough = (tmdbId: number, seasonNumber: number) => {
  const { t } = useTranslation();
  return useMediaMutation({
    errorToast: t("tv.toasts.markThroughError"),
    mutationFn: (episodeNumber: number) => markEpisodesWatchedThrough(tmdbId, seasonNumber, episodeNumber),
    event: (episodeNumber) => ({ type: "episodes-watched-through", tmdbId, seasonNumber, episodeNumber }),
  });
};
