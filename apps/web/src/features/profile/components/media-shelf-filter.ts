import type { UserMediaShelfType } from "@/features/profile/api";
import { translate, type TranslationKey } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

export type MediaShelfFilter = "all" | "movie" | "serial";
export type MediaShelfCounts = { movie: number; tv: number };

// Getter labels stay dynamic so a language switch updates every render without a reload.
export const mediaShelfFilters: Array<{ key: MediaShelfFilter; label: string }> = [
  { key: "all", get label() { return translate("profile.mediaShelf.filters.all"); } },
  { key: "movie", get label() { return translate("profile.mediaShelf.filters.movie"); } },
  { key: "serial", get label() { return translate("profile.mediaShelf.filters.serial"); } },
];

export const toMediaShelfType = (filter: MediaShelfFilter): UserMediaShelfType =>
  filter === "serial" ? "tv" : filter;

export const mediaShelfCount = (filter: MediaShelfFilter, counts: MediaShelfCounts): number => {
  if (filter === "movie") return counts.movie;
  if (filter === "serial") return counts.tv;
  return counts.movie + counts.tv;
};

const optionWordKeys: Record<MediaShelfFilter, TranslationKey> = {
  all: "profile.mediaShelf.optionWords.all",
  movie: "profile.mediaShelf.optionWords.movie",
  serial: "profile.mediaShelf.optionWords.serial",
};
const optionLabelKeys: Record<MediaShelfFilter, TranslationKey> = {
  all: "profile.mediaShelf.optionLabels.all",
  movie: "profile.mediaShelf.optionLabels.movie",
  serial: "profile.mediaShelf.optionLabels.serial",
};

// Sentence-filter options; counts are optional because liked reviews don't report them.
export const mediaShelfOptions = (counts?: MediaShelfCounts) =>
  mediaShelfFilters.map(({ key }) => {
    const word = translate(optionWordKeys[key]);
    const label = translate(optionLabelKeys[key]);
    return {
      value: key,
      word,
      label: counts ? `${label} · ${formatNumber(mediaShelfCount(key, counts))}` : label,
    };
  });
