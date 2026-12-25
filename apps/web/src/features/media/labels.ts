import { translate } from "@/features/locale/i18n";
import { formatNumber, getDisplayName } from "@/lib/format-locale";
import type { Locale } from "@interis/contracts";

// "English" from "en"; falls back to the upper-cased code where Intl can't name it.
export const toLanguageLabel = (
  languageCode: string | null,
  locale?: Locale,
): string | null => {
  if (!languageCode) return null;
  const label = getDisplayName("language", languageCode, undefined, locale);
  return label === languageCode ? languageCode.toUpperCase() : label;
};

export const formatArchiveCount = (count: number): string => {
  const formatted = formatNumber(count);
  return count === 1
    ? translate("media.archiveCountOne", { formattedCount: formatted })
    : translate("media.archiveCountMany", { formattedCount: formatted });
};
