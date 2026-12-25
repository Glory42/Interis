import { translate } from "@/features/locale/i18n";
import { formatNumber, getDisplayName } from "@/lib/format-locale";

// "English" from "en"; falls back to the upper-cased code where Intl can't name it.
export const toLanguageLabel = (languageCode: string | null): string | null => {
  if (!languageCode) return null;
  const label = getDisplayName("language", languageCode);
  return label === languageCode ? languageCode.toUpperCase() : label;
};

export const formatArchiveCount = (count: number): string => {
  const formatted = formatNumber(count);
  return count === 1
    ? translate("media.archiveCountOne", { formattedCount: formatted })
    : translate("media.archiveCountMany", { formattedCount: formatted });
};
