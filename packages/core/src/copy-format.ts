// Matches @interis/contracts' Locale union without adding a dependency to core.
export type CopyLocale = "en" | "tr";

export const copyIntlLocale = (locale: CopyLocale): string =>
  locale === "tr" ? "tr-TR" : "en-US";

export const formatCopyNumber = (
  value: number,
  locale: CopyLocale = "en",
  options?: Intl.NumberFormatOptions,
): string => new Intl.NumberFormat(copyIntlLocale(locale), options).format(value);

export const formatCopyDecimal = (value: number, locale: CopyLocale = "en"): string =>
  formatCopyNumber(value, locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

export const formatCopyPercent = (share: number, locale: CopyLocale = "en"): string =>
  formatCopyNumber(share, locale, {
    style: "percent",
    maximumFractionDigits: 0,
  });

const FRONT_SUFFIX_DIGITS = new Set([0, 2, 5, 7, 8]);

// "1990s" / "1990'lar", or the shortened "90s" / "90'lar" form used by the story slides.
export const formatDecadeLabelForLocale = (
  decade: number,
  locale: CopyLocale = "en",
  options: { short?: boolean } = {},
): string => {
  const value = options.short
    ? String(decade).slice(-2)
    : formatCopyNumber(decade, "en", { useGrouping: false });
  if (locale === "tr") {
    const suffix = FRONT_SUFFIX_DIGITS.has(Math.floor((decade % 100) / 10)) ? "ler" : "lar";
    return `${value}'${suffix}`;
  }
  return `${value}s`;
};
