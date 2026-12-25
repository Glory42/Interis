import { translate, type TranslationKey } from "@/features/locale/i18n";
import type { MediaKind } from "@/features/media/media-cache";
import type { MediaFollowingPerson } from "@/features/media/following/api";
import { formatNumber } from "@/lib/format-locale";
import { formatDateOnlyLabel } from "@/lib/time";

const WATCH_STATUS_KEYS: Record<
  NonNullable<MediaFollowingPerson["watchStatus"]>,
  TranslationKey
> = {
  watching: "mediaFollowing.status.watching",
  paused: "mediaFollowing.status.paused",
  dropped: "mediaFollowing.status.dropped",
  completed: "mediaFollowing.status.completed",
};

// "Watched · Mar 3, 2026", "Watching", "Rated"… for one row of the list.
export const toFollowingStatusLabel = (person: MediaFollowingPerson): string => {
  const status = person.watchStatus
    ? translate(WATCH_STATUS_KEYS[person.watchStatus])
    : person.watched
      ? translate("mediaFollowing.status.watched")
      : person.rating !== null
        ? translate("mediaFollowing.status.rated")
        : translate("mediaFollowing.status.reviewed");
  return person.watchedDate
    ? `${status} · ${formatDateOnlyLabel(person.watchedDate)}`
    : status;
};

export const toFollowingSummaryLabel = (kind: MediaKind, count: number): string => {
  const key: TranslationKey =
    kind === "film"
      ? count === 1
        ? "mediaFollowing.summary.filmOne"
        : "mediaFollowing.summary.filmMany"
      : count === 1
        ? "mediaFollowing.summary.tvOne"
        : "mediaFollowing.summary.tvMany";
  return translate(key, { formattedCount: formatNumber(count) });
};

// One decimal, like every other rocket score on the page.
export const roundAverage = (average: number): number => Math.round(average * 10) / 10;
