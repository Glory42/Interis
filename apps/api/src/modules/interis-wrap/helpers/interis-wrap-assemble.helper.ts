import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { seasonFallbackName } from "../../tv/helpers/tv-fallback-labels.helper";
import type {
  InterisWrap,
  InterisWrapDepth,
  InterisWrapSpotlightReview,
  YearTotals,
} from "../types/interis-wrap.types";

// Fewer logs than this and the page and card show the short version.
export const INTERIS_WRAP_FULL_MIN_LOGS = 10;
const EXCERPT_LENGTH = 220;

export const depthFor = (logs: number): InterisWrapDepth =>
  logs === 0 ? "empty" : logs < INTERIS_WRAP_FULL_MIN_LOGS ? "thin" : "full";

const toHours = (minutes: number) => Math.round(minutes / 60);
const roundRating = (value: number | null) => (value === null ? null : Math.round(value * 100) / 100);

export const totalsWithHours = (totals: YearTotals): InterisWrap["totals"] => ({
  ...totals,
  logs: totals.filmLogs + totals.seriesLogs,
  hoursWatched: toHours(totals.filmMinutes + totals.episodeMinutes),
  filmHours: toHours(totals.filmMinutes),
  seriesHours: toHours(totals.episodeMinutes),
});

// The API leaves out months with no logs; the recap keeps all twelve.
export const fillMonths = (rows: { month: number; count: number }[]) => {
  const counts = new Map(rows.map((row) => [Number(row.month), Number(row.count)]));
  return Array.from({ length: 12 }, (_, index) => ({ month: index + 1, count: counts.get(index + 1) ?? 0 }));
};

// The month with the most logs, the earlier one on a tie; null for an empty year.
export const busiestMonthOf = (months: { month: number; count: number }[]) =>
  months.reduce<{ month: number; count: number } | null>(
    (best, month) => (month.count > 0 && (!best || month.count > best.count) ? month : best),
    null,
  );

// The day with the most logs, the earlier one on a tie; null for an empty year.
export const busiestDayOf = (days: { day: string; count: number }[]) =>
  days.reduce<{ day: string; count: number } | null>((best, day) => {
    if (day.count <= 0) return best;
    if (!best || day.count > best.count || (day.count === best.count && day.day < best.day)) {
      return day;
    }
    return best;
  }, null);

// Share of the year's distinct titles released before 1980, 0–1.
export const pre1980ShareOf = (decades: { decade: number; count: number }[]): number | null => {
  const total = decades.reduce((sum, row) => sum + row.count, 0);
  if (total === 0) return null;
  const pre = decades
    .filter((row) => row.decade < 1980)
    .reduce((sum, row) => sum + row.count, 0);
  return Math.round((pre / total) * 1000) / 1000;
};

// The median release year is the user-facing "viewing age".
export const viewingAgeOf = (median: number | null): number | null =>
  median === null ? null : Math.round(median);

const excerptOf = (content: string) => {
  const flat = content.replace(/\s+/g, " ").trim();
  return flat.length <= EXCERPT_LENGTH ? flat : `${flat.slice(0, EXCERPT_LENGTH - 1).trimEnd()}…`;
};

type MostLikedRow = {
  id: string;
  content: string;
  containsSpoilers: boolean;
  mediaType: string;
  tmdbId: number | null;
  mediaTitle: string | null;
  posterPath: string | null;
  seasonNumber: number | null;
  episodeNumber: number | null;
  likeCount: number;
};

type SpotlightReviewRow = {
  id: string;
  content: string;
  containsSpoilers: boolean;
};

// The review attached to the spotlight title; spoilers stay out of the excerpt.
export const toSpotlightReview = (row: SpotlightReviewRow | null): InterisWrapSpotlightReview | null => {
  if (!row) return null;
  return {
    id: row.id,
    excerpt: row.containsSpoilers ? "" : excerptOf(row.content),
    containsSpoilers: row.containsSpoilers,
  };
};

const unknownMostLikedTitle = (isFilm: boolean, locale: Locale): string =>
  locale === "tr"
    ? isFilm
      ? "Bilinmeyen film"
      : "Bilinmeyen dizi"
    : isFilm
      ? "Unknown film"
      : "Unknown series";

const mostLikedSuffixPattern = /^(.*?)( · (S\d+E\d+|Season \d+))$/;

// We keep the English canonical title in the per-year cache and localize the
// generated parts on read, without changing the wire shape.
export const localizeMostLikedTitle = (
  mediaTitle: string,
  isFilm: boolean,
  locale: Locale,
): { baseTitle: string; suffix: string } => {
  const match = mostLikedSuffixPattern.exec(mediaTitle);
  let baseTitle = match?.[1] ?? mediaTitle;
  let suffix = match?.[2] ?? "";
  if (baseTitle === unknownMostLikedTitle(isFilm, DEFAULT_LOCALE)) {
    baseTitle = unknownMostLikedTitle(isFilm, locale);
  }
  const seasonMatch = /^Season (\d+)$/.exec(match?.[3] ?? "");
  if (seasonMatch) {
    suffix = ` · ${seasonFallbackName(Number(seasonMatch[1]), locale)}`;
  }
  return { baseTitle, suffix };
};

// Season and episode Reviews read as "Title · Season 2" / "Title · S2E3", as on the review page.
// The year cache stores this canonical English title; localizeMostLikedTitle localizes on read.
export const toMostLikedReview = (row: MostLikedRow | null): InterisWrap["reviews"]["mostLiked"] => {
  if (!row) return null;
  const isFilm = row.mediaType === "movie";
  let mediaTitle = row.mediaTitle ?? unknownMostLikedTitle(isFilm, DEFAULT_LOCALE);
  if (!isFilm && row.seasonNumber !== null) {
    const label =
      row.episodeNumber !== null
        ? `S${row.seasonNumber}E${row.episodeNumber}`
        : seasonFallbackName(row.seasonNumber, DEFAULT_LOCALE);
    mediaTitle = `${mediaTitle} · ${label}`;
  }
  return {
    id: row.id,
    mediaType: (isFilm ? "movie" : "tv"),
    tmdbId: row.tmdbId,
    mediaTitle,
    posterPath: row.posterPath,
    likeCount: Number(row.likeCount),
    containsSpoilers: row.containsSpoilers,
    excerpt: row.containsSpoilers ? "" : excerptOf(row.content),
    translationFallback: false,
  };
};

export const roundedRatings = (average: number | null, ratedLogs: number, communityAverage: number | null) => ({
  average: roundRating(average),
  ratedLogs,
  communityAverage: roundRating(communityAverage),
});
