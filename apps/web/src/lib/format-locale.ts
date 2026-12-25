import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { getActiveLocale } from "@/features/locale/locale-store";

export const INTL_LOCALE_TAGS: Record<Locale, string> = {
  en: "en-US",
  tr: "tr-TR",
};

export const toIntlLocale = (
  locale: Locale = getActiveLocale(),
): string => INTL_LOCALE_TAGS[locale] ?? INTL_LOCALE_TAGS[DEFAULT_LOCALE];

export const formatNumber = (
  value: number,
  options?: Intl.NumberFormatOptions,
  locale?: Locale,
): string =>
  new Intl.NumberFormat(toIntlLocale(locale), options).format(value);

export const formatOneDecimal = (value: number, locale?: Locale): string =>
  formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }, locale);

export const formatDateValue = (
  value: Date | string | number,
  options?: Intl.DateTimeFormatOptions,
  locale?: Locale,
): string => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return new Intl.DateTimeFormat(toIntlLocale(locale), options).format(date);
};

export const formatRelativeValue = (
  value: number,
  unit: Intl.RelativeTimeFormatUnit,
  options?: Intl.RelativeTimeFormatOptions,
  locale?: Locale,
): string =>
  new Intl.RelativeTimeFormat(toIntlLocale(locale), {
    numeric: "auto",
    ...options,
  }).format(value, unit);

const displayNamesCache = new Map<string, Intl.DisplayNames | null>();

export const getDisplayName = (
  type: "language" | "region" | "currency" | "script",
  code: string,
  options?: Intl.DisplayNamesOptions,
  locale?: Locale,
): string => {
  const intlLocale = toIntlLocale(locale);
  const cacheKey = `${intlLocale}:${type}:${JSON.stringify(options ?? {})}`;
  if (!displayNamesCache.has(cacheKey)) {
    try {
      displayNamesCache.set(
        cacheKey,
        new Intl.DisplayNames([intlLocale], { type, ...options }),
      );
    } catch {
      displayNamesCache.set(cacheKey, null);
    }
  }

  try {
    return displayNamesCache.get(cacheKey)?.of(code) ?? code;
  } catch {
    return code;
  }
};

const collatorCache = new Map<string, Intl.Collator>();

export const getLocaleCollator = (
  options?: Intl.CollatorOptions,
  locale?: Locale,
): Intl.Collator => {
  const intlLocale = toIntlLocale(locale);
  const cacheKey = `${intlLocale}:${JSON.stringify(options ?? {})}`;
  let collator = collatorCache.get(cacheKey);
  if (!collator) {
    collator = new Intl.Collator(intlLocale, options);
    collatorCache.set(cacheKey, collator);
  }
  return collator;
};

export const compareLocalized = (
  left: string,
  right: string,
  options?: Intl.CollatorOptions,
  locale?: Locale,
): number => getLocaleCollator(options, locale).compare(left, right);
