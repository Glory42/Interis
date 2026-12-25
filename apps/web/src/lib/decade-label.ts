import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

const FRONT_SUFFIX_DIGITS = new Set([0, 2, 5, 7, 8]);

// "1990s" / "1990'lar", or the shortened "90s" / "90'lar" form used by the story slides.
export const formatDecadeLabel = (
  decade: number,
  options: { short?: boolean } = {},
): string => {
  const value = options.short
    ? String(decade).slice(-2)
    : formatNumber(decade, { useGrouping: false });
  const usesFrontSuffix = FRONT_SUFFIX_DIGITS.has(Math.floor((decade % 100) / 10));
  return translate(usesFrontSuffix ? "shared.decade.ler" : "shared.decade.lar", {
    decade: value,
  });
};
