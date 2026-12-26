import {
  listShareParts,
  listShareText,
  mediaShareParts,
  mediaShareText,
  personShareParts,
  personShareText,
  profileShareParts,
  profileShareText,
  recapCardStats,
  recapHighlight,
  recapShareParts,
  recapShareText,
  recapShareTitleKind,
  reviewShareParts,
  reviewShareText,
  seasonShareSeason,
  seasonShareText,
  shareCardPath,
  type RecapCardSummary,
  type RecapShareSummary,
  type ShareCardKind,
  type ShareText,
} from "./share-meta";

// Matches @interis/contracts' Locale union without adding a dependency to core.
export type ShareCopyLocale = "en" | "tr";

const shareNumber = (value: number, locale: ShareCopyLocale): string =>
  new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US").format(value);

export const reviewShareTextForLocale = (
  input: {
    authorName: string;
    mediaTitle: string;
    content: string;
    containsSpoilers: boolean;
  },
  locale: ShareCopyLocale = "en",
): ShareText => {
  if (locale === "en") return reviewShareText(input);
  const parts = reviewShareParts(input);
  return {
    title: `${parts.authorName} adlı kullanıcının ${parts.mediaTitle} incelemesi`,
    description: parts.containsSpoilers
      ? `${parts.mediaTitle} için spoiler içerir. Interis'te okuyun.`
      : (parts.excerpt ?? ""),
  };
};

export const profileShareTextForLocale = (
  input: { username: string; displayName: string; bio: string | null },
  locale: ShareCopyLocale = "en",
): ShareText => {
  if (locale === "en") return profileShareText(input);
  const parts = profileShareParts(input);
  return {
    title: parts.title,
    description:
      parts.bioExcerpt ??
      `${input.displayName} adlı kişinin Interis'teki film ve dizi günlüğü.`,
  };
};

export const listShareTextForLocale = (
  input: {
    title: string;
    ownerName: string;
    description: string | null;
    entryCount: number;
  },
  locale: ShareCopyLocale = "en",
): ShareText => {
  if (locale === "en") return listShareText(input);
  const parts = listShareParts(input);
  return {
    title: `${parts.title} · ${parts.ownerName} listesi`,
    description:
      parts.excerpt ??
      `${parts.ownerName} tarafından Interis'te seçilen ${shareNumber(parts.entryCount, locale)} başlık.`,
  };
};

export const mediaShareTextForLocale = (
  input: { title: string; year: number | null; overview: string | null },
  locale: ShareCopyLocale = "en",
): ShareText => {
  if (locale === "en") return mediaShareText(input);
  const { title, excerpt } = mediaShareParts(input);
  return {
    title,
    description: excerpt ?? `Interis'te ${input.title}.`,
  };
};

export const seasonLabelForLocale = (
  seasonNumber: number,
  locale: ShareCopyLocale = "en",
): string => {
  const season = seasonShareSeason(seasonNumber);
  if (locale === "tr") {
    return season.specials ? "Özel Bölümler" : `Sezon ${season.number}`;
  }
  return season.specials ? "Specials" : `Season ${season.number}`;
};

export const seasonShareTextForLocale = (
  input: { title: string; year: number | null; overview: string | null },
  seasonNumber: number,
  locale: ShareCopyLocale = "en",
): ShareText => {
  if (locale === "en") return seasonShareText(input, seasonNumber);
  return {
    title: `${input.title} · ${seasonLabelForLocale(seasonNumber, locale)}`,
    description: mediaShareTextForLocale(input, locale).description,
  };
};

export const personShareTextForLocale = (
  input: { name: string; role: "actor" | "director" },
  locale: ShareCopyLocale = "en",
): ShareText => {
  if (locale === "en") return personShareText(input);
  const { title, role } = personShareParts(input);
  return {
    title,
    description:
      role === "actor"
        ? `Interis'te ${input.name} oyunculuğundaki filmler ve diziler.`
        : `Interis'te ${input.name} yönetmenliğindeki filmler ve diziler.`,
  };
};

export const recapShareTextForLocale = (
  recap: RecapShareSummary,
  locale: ShareCopyLocale = "en",
): ShareText => {
  if (locale === "en") return recapShareText(recap);
  const name = recap.user.displayName;
  const title =
    recapShareTitleKind(recap) === "partial"
      ? `${name} · ${recap.year} şimdiye kadar`
      : `${name} · ${recap.year} incelemesi`;
  const { isEmpty, counts, highlight } = recapShareParts(recap);
  if (isEmpty) {
    return {
      title,
      description: `Interis'te ${name}'in film ve dizi yılı.`,
    };
  }

  const parts = counts.map((part) => {
    const noun =
      part.kind === "film" ? "film" : part.kind === "series" ? "dizi" : "saat";
    return `${shareNumber(part.count, locale)} ${noun}`;
  });
  const joined =
    parts.length > 1
      ? `${parts.slice(0, -1).join(", ")} ve ${parts.at(-1)}`
      : (parts[0] ?? "");
  const highlightText = highlight
    ? highlight.kind === "director"
      ? `En çok izlenen yönetmen: ${highlight.value}.`
      : `En çok izlenen tür: ${highlight.value}.`
    : null;
  return {
    title,
    description: `Interis'te ${joined}.${highlightText ? ` ${highlightText}` : ""}`,
  };
};

export const recapCardStatsForLocale = (
  recap: Pick<RecapCardSummary, "depth" | "totals">,
  locale: ShareCopyLocale = "en",
) => {
  if (locale === "en") return recapCardStats(recap);
  if (recap.depth === "empty") return [];
  const { films, series, hoursWatched } = recap.totals;
  return [
    { label: "Film", value: films },
    ...(series > 0 ? [{ label: "Dizi", value: series }] : []),
    ...(hoursWatched > 0 ? [{ label: "Saat", value: hoursWatched }] : []),
  ];
};

export const recapHighlightForLocale = (
  recap: Pick<RecapCardSummary, "topDirectors" | "topGenres">,
  locale: ShareCopyLocale = "en",
) => {
  if (locale === "en") return recapHighlight(recap);
  const highlight = recapHighlight(recap);
  if (!highlight) return null;
  return {
    label:
      highlight.label === "Top director"
        ? "En çok izlenen yönetmen"
        : "En çok izlenen tür",
    value: highlight.value,
  };
};

// English keeps its unlocalized card URL; Turkish opts in via ?locale=tr.
export const shareCardPathForLocale = (
  kind: ShareCardKind,
  id: string | number,
  version?: string,
  locale: ShareCopyLocale = "en",
): string => {
  const path = shareCardPath(kind, id, version);
  if (locale === "en") return path;
  return `${path}${path.includes("?") ? "&" : "?"}locale=${encodeURIComponent(locale)}`;
};
