import { translate } from "@/features/locale/i18n";
import { formatDateValue } from "@/lib/format-locale";
import { formatRelativeTime } from "@/lib/time";
import type { PublicProfile } from "@/types/api";

export const getProfileDisplayName = (profile: PublicProfile): string => {
  return profile.displayUsername ?? profile.name ?? profile.username;
};

export const formatJoinedDate = (
  value: string | null | undefined,
  variant: "short" | "long" = "short",
): string => {
  if (!value) {
    return translate("profile.utils.unknown");
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return formatDateValue(date, {
    month: variant === "long" ? "long" : "short",
    year: "numeric",
  });
};

// "Sun Nov 1" / "1 Kas Paz": shortest localized weekday-month-day without the ICU comma.
export const formatWeekdayMonthDay = (value: Date | string): string =>
  formatDateValue(value, { weekday: "short", month: "short", day: "numeric" }).replace(",", "");

export const getRelativeTime = (value: string | null | undefined): string => {
  if (!value) {
    return translate("profile.utils.noActivity");
  }

  return formatRelativeTime(value, { maxUnit: "year" });
};
