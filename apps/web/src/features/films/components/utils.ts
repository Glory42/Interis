import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

export const toReleaseYear = (
  releaseDate: string | null | undefined,
): string | null => {
  if (!releaseDate || releaseDate.length < 4) {
    return null;
  }

  return releaseDate.slice(0, 4);
};

export const formatRuntimeLabel = (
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

  const normalizedMinutes = Math.floor(runtimeMinutes);
  const hours = Math.floor(normalizedMinutes / 60);
  const minutes = normalizedMinutes % 60;

  if (hours === 0) {
    return translate("films.detail.runtime.minutes", {
      minutes: formatNumber(minutes),
    });
  }

  if (minutes === 0) {
    return translate("films.detail.runtime.hours", {
      hours: formatNumber(hours),
    });
  }

  return translate("films.detail.runtime.hoursMinutes", {
    hours: formatNumber(hours),
    minutes: formatNumber(minutes),
  });
};
