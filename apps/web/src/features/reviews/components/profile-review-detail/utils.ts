import { formatDateLabel, formatRelativeTime as formatRelativeTimeValue } from "@/lib/time";

export const formatRelativeTime = (value: string): string => {
  return formatRelativeTimeValue(value);
};

// "Mon Nov 2" in English, localized order/names elsewhere; null on a bad date.
export const formatReviewDayLabel = (value: string): string | null => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return formatDateLabel(value, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).replace(",", "");
};
