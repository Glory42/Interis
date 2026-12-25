import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

export const formatEpisodeRuntimeLabel = (
  runtimeMinutes: number | null | undefined,
): string | null => {
  if (
    runtimeMinutes === null ||
    runtimeMinutes === undefined ||
    !Number.isFinite(runtimeMinutes) ||
    runtimeMinutes <= 0
  ) {
    return null;
  }

  return translate("tvDetail.runtime", {
    minutes: formatNumber(Math.floor(runtimeMinutes)),
  });
};
