import { toIsoWeek } from "@interis/core";
import { translate, type TranslationKey } from "@/features/locale/i18n";
import { getActiveLocale } from "@/features/locale/locale-store";
import type { FeedRow, FeedTitleGroup } from "@/features/feed/types";
import { formatDateOnlyLabel, parseDateOnly } from "@/lib/time";
import { formatDateValue, formatNumber, toIntlLocale } from "@/lib/format-locale";

const VERB_KEYS: TranslationKey[] = [
  "feed.verbs.rewatched",
  "feed.verbs.watched",
  "feed.verbs.reviewed",
  "feed.verbs.rated",
  "feed.verbs.liked",
  "feed.verbs.wantsToWatch",
];

export type FeedDay = { key: string; label: string; week: string; rows: FeedRow[] };

const verbKeyFor = (group: FeedTitleGroup): TranslationKey => {
  if (group.watched) return group.rewatch ? "feed.verbs.rewatched" : "feed.verbs.watched";
  if (group.review) return "feed.verbs.reviewed";
  if (group.rating !== null) return "feed.verbs.rated";
  if (group.liked) return "feed.verbs.liked";
  return "feed.verbs.wantsToWatch";
};

// What the person did with the title: the strongest action wins.
export const verbFor = (group: FeedTitleGroup): string => translate(verbKeyFor(group));

// "Watched Nov 1" when the watch predates the log's day (logged today, watched last week); null otherwise.
export const watchedDayLabel = (group: FeedTitleGroup, loggedDay: string): string | null => {
  const watchedDate = group.log?.watchedDate;
  if (!watchedDate || watchedDate === loggedDay) return null;
  const [year, month, day] = watchedDate.split("-").map(Number);
  if (!year || !month || !day) return null;
  const locale = getActiveLocale();
  const sameYear = year === Number(loggedDay.slice(0, 4));
  const formatted = formatDateOnlyLabel(
    watchedDate,
    sameYear ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" },
    locale,
  ).toLocaleUpperCase(toIntlLocale(locale));
  return translate("feed.watchedOn", { date: formatted }, locale);
};

// The page of a film or a series.
export const titleRoute = (mediaType: string) => (mediaType === "tv" ? "/serials/$tmdbId" : "/movies/$tmdbId");

const pad = (value: number) => String(value).padStart(2, "0");

// "S01E04" for an episode, "S01" for a whole season.
export const episodeCode = (group: FeedTitleGroup): string =>
  `S${pad(group.seasonNumber ?? 0)}${group.episodeNumber !== null ? `E${pad(group.episodeNumber)}` : ""}`;

export const titlesVerb = (row: Extract<FeedRow, { kind: "titles" }>) => {
  const count = row.titles.length;
  const key: TranslationKey =
    row.action === "liked"
      ? count === 1
        ? "feed.titles.likedOne"
        : "feed.titles.likedMany"
      : count === 1
        ? "feed.titles.addedOne"
        : "feed.titles.addedMany";
  return translate(key, { formattedCount: formatNumber(count) });
};

export const followsVerb = (row: Extract<FeedRow, { kind: "follows" }>) =>
  translate(row.usernames.length === 1 ? "feed.follows.one" : "feed.follows.many", {
    formattedCount: formatNumber(row.usernames.length),
  });

// "rated and liked 8 episodes" for a folded run of one show's seasons and episodes.
export const episodesSummary = (groups: FeedTitleGroup[]): string => {
  const verbKeys = VERB_KEYS.filter((key) => groups.some((group) => verbKeyFor(group) === key));
  const verbs = verbKeys.map((key) => translate(key)).join(translate("feed.verbs.joiner"));
  const hasSeasons = groups.some((group) => group.episodeNumber === null);
  const hasEpisodes = groups.some((group) => group.episodeNumber !== null);
  const unitKey: TranslationKey =
    hasSeasons && hasEpisodes
      ? "feed.episodes.seasonsAndEpisodes"
      : hasSeasons
        ? "feed.episodes.seasons"
        : "feed.episodes.episodes";
  return translate("feed.episodes.summary", {
    verbs,
    formattedCount: formatNumber(groups.length),
    unit: translate(unitKey),
  });
};

// Splits the rows into the days the API gave them, each headed by a slate ("MON · NOV 2" · "WK 45").
export const toFeedDays = (rows: FeedRow[], locale = getActiveLocale()): FeedDay[] => {
  const days: FeedDay[] = [];
  for (const row of rows) {
    const last = days.at(-1);
    if (last?.key === row.day) {
      last.rows.push(row);
      continue;
    }
    const date = parseDateOnly(row.day);
    const intlLocale = toIntlLocale(locale);
    const weekday = formatDateValue(date, { weekday: "short" }, locale).toLocaleUpperCase(intlLocale);
    const month = formatDateValue(date, { month: "short" }, locale).toLocaleUpperCase(intlLocale);
    days.push({
      key: row.day,
      label: `${weekday} · ${month} ${formatNumber(date.getDate(), undefined, locale)}`,
      week: translate("feed.days.week", { week: formatNumber(toIsoWeek(date), undefined, locale) }, locale),
      rows: [row],
    });
  }
  return days;
};
