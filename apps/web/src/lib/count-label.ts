import type { Locale } from "@interis/contracts";
import { formatNumber } from "@/lib/format-locale";

export const formatCountLabel = (
  count: number,
  singular: string,
  plural = `${singular}s`,
  locale?: Locale,
): string =>
  `${formatNumber(count, undefined, locale)} ${count === 1 ? singular : plural}`;
