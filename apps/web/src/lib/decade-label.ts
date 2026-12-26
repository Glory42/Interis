import { formatDecadeLabelForLocale } from "@interis/core";
import { getActiveLocale } from "@/features/locale/locale-store";

export const formatDecadeLabel = (
  decade: number,
  options: { short?: boolean } = {},
): string => formatDecadeLabelForLocale(decade, getActiveLocale(), options);
