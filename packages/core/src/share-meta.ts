// Pure link-preview copy and card-path rules shared by the web app, the API
// and the Pages Function, so a shared link reads and points at the same card
// wherever it is rendered.

export const SHARE_DESCRIPTION_MAX_LENGTH = 160;

export type ShareText = { title: string; description: string };

export const displayNameOf = (person: {
  username: string;
  displayUsername?: string | null;
}): string => person.displayUsername ?? person.username;

// Whitespace collapsed and cut at a word boundary, with an ellipsis when cut.
export const shareExcerpt = (text: string, maxLength = SHARE_DESCRIPTION_MAX_LENGTH): string => {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= maxLength) return flat;
  const cut = flat.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
};

export const titleWithYear = (title: string, year: number | null | undefined) =>
  year ? `${title} (${year})` : title;

export type SeasonShareSeason = { specials: true } | { specials: false; number: number };

export const seasonShareSeason = (seasonNumber: number): SeasonShareSeason =>
  seasonNumber === 0 ? { specials: true } : { specials: false, number: seasonNumber };

export const seasonLabel = (seasonNumber: number) => {
  const season = seasonShareSeason(seasonNumber);
  return season.specials ? "Specials" : `Season ${season.number}`;
};

export type ReviewShareParts = {
  authorName: string;
  mediaTitle: string;
  containsSpoilers: boolean;
  excerpt: string | null;
};

export const reviewShareParts = (input: {
  authorName: string;
  mediaTitle: string;
  content: string;
  containsSpoilers: boolean;
}): ReviewShareParts => ({
  authorName: input.authorName,
  mediaTitle: input.mediaTitle,
  containsSpoilers: input.containsSpoilers,
  excerpt: input.containsSpoilers ? null : shareExcerpt(input.content),
});

export const reviewShareText = (input: {
  authorName: string;
  mediaTitle: string;
  content: string;
  containsSpoilers: boolean;
}): ShareText => {
  const parts = reviewShareParts(input);
  return {
    title: `${parts.authorName}'s review of ${parts.mediaTitle}`,
    description: parts.containsSpoilers
      ? `Contains spoilers for ${parts.mediaTitle}. Read on Interis.`
      : (parts.excerpt ?? ""),
  };
};

export type ProfileShareParts = { title: string; bioExcerpt: string | null };

export const profileShareParts = (input: {
  username: string;
  displayName: string;
  bio: string | null;
}): ProfileShareParts => ({
  title: `${input.displayName} (@${input.username})`,
  bioExcerpt: input.bio?.trim() ? shareExcerpt(input.bio) : null,
});

export const profileShareText = (input: {
  username: string;
  displayName: string;
  bio: string | null;
}): ShareText => {
  const parts = profileShareParts(input);
  return {
    title: parts.title,
    description:
      parts.bioExcerpt ?? `${input.displayName}'s movie and TV journal on Interis.`,
  };
};

export type ListShareParts = {
  title: string;
  ownerName: string;
  excerpt: string | null;
  entryCount: number;
};

export const listShareParts = (input: {
  title: string;
  ownerName: string;
  description: string | null;
  entryCount: number;
}): ListShareParts => ({
  title: input.title,
  ownerName: input.ownerName,
  excerpt: input.description?.trim() ? shareExcerpt(input.description) : null,
  entryCount: input.entryCount,
});

export const listShareText = (input: {
  title: string;
  ownerName: string;
  description: string | null;
  entryCount: number;
}): ShareText => {
  const parts = listShareParts(input);
  return {
    title: `${parts.title} · a list by ${parts.ownerName}`,
    description:
      parts.excerpt ??
      `${parts.entryCount} ${parts.entryCount === 1 ? "title" : "titles"} curated by ${parts.ownerName} on Interis.`,
  };
};

export type MediaShareParts = { title: string; excerpt: string | null };

export const mediaShareParts = (input: {
  title: string;
  year: number | null;
  overview: string | null;
}): MediaShareParts => ({
  title: titleWithYear(input.title, input.year),
  excerpt: input.overview?.trim() ? shareExcerpt(input.overview) : null,
});

export const mediaShareText = (input: {
  title: string;
  year: number | null;
  overview: string | null;
}): ShareText => {
  const { title, excerpt } = mediaShareParts(input);
  return {
    title,
    description: excerpt ?? `${input.title} on Interis.`,
  };
};

export const seasonShareText = (
  input: { title: string; year: number | null; overview: string | null },
  seasonNumber: number,
): ShareText => ({
  title: `${input.title} · ${seasonLabel(seasonNumber)}`,
  description: mediaShareText(input).description,
});

export type PersonShareRole = "actor" | "director";
export type PersonShareParts = { title: string; role: PersonShareRole };

export const personShareParts = (input: {
  name: string;
  role: PersonShareRole;
}): PersonShareParts => ({
  title: input.name,
  role: input.role,
});

export const personShareText = (input: {
  name: string;
  role: PersonShareRole;
}): ShareText => {
  const { title, role } = personShareParts(input);
  return {
    title,
    description:
      role === "actor"
        ? `Films and TV featuring ${input.name} on Interis.`
        : `Films and TV directed by ${input.name} on Interis.`,
  };
};

export type RecapShareSummary = {
  year: number;
  isPartialYear: boolean;
  depth: "empty" | "thin" | "full";
  user: { displayName: string };
  totals: { films: number; series: number; hoursWatched: number };
  topDirectors: readonly { director: string }[];
  topGenres: readonly { genre: string }[];
};

export type RecapCardSummary = Pick<
  RecapShareSummary,
  "depth" | "totals" | "topDirectors" | "topGenres" | "isPartialYear"
> & {
  posterPaths: readonly string[];
};

const countOf = (count: number, one: string, many: string) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;

export type RecapShareCountKind = "film" | "series" | "hour";
export type RecapShareCount = { kind: RecapShareCountKind; count: number };
export type RecapShareHighlight = { kind: "director" | "genre"; value: string };
export type RecapShareParts = {
  isEmpty: boolean;
  counts: RecapShareCount[];
  highlight: RecapShareHighlight | null;
};

const recapCountParts = (recap: Pick<RecapCardSummary, "depth" | "totals">): RecapShareCount[] => {
  if (recap.depth === "empty") return [];
  const { films, series, hoursWatched } = recap.totals;
  const counts: RecapShareCount[] = [{ kind: "film", count: films }];
  if (series > 0) counts.push({ kind: "series", count: series });
  if (hoursWatched > 0) counts.push({ kind: "hour", count: hoursWatched });
  return counts;
};

const recapHighlightOf = (
  recap: Pick<RecapCardSummary, "topDirectors" | "topGenres">,
): RecapShareHighlight | null => {
  const director = recap.topDirectors[0];
  if (director) return { kind: "director", value: director.director };
  const genre = recap.topGenres[0];
  return genre ? { kind: "genre", value: genre.genre } : null;
};

// Films always, Series and hours only when there are any; nothing for an empty year.
export const recapCardStats = (recap: Pick<RecapCardSummary, "depth" | "totals">) =>
  recapCountParts(recap).map((part) => {
    switch (part.kind) {
      case "film":
        return { label: part.count === 1 ? "Film" : "Films", value: part.count };
      case "series":
        return { label: "Series", value: part.count };
      case "hour":
        return { label: part.count === 1 ? "Hour" : "Hours", value: part.count };
    }
  });

// The top director when there is one, else the top genre.
export const recapHighlight = (
  recap: Pick<RecapCardSummary, "topDirectors" | "topGenres">,
): { label: string; value: string } | null => {
  const highlight = recapHighlightOf(recap);
  if (!highlight) return null;
  return highlight.kind === "director"
    ? { label: "Top director", value: highlight.value }
    : { label: "Top genre", value: highlight.value };
};

export type RecapShareTitleKind = "partial" | "full";

export const recapShareTitleKind = (
  recap: Pick<RecapShareSummary, "isPartialYear">,
): RecapShareTitleKind => (recap.isPartialYear ? "partial" : "full");

// Shared recap rules: films always, series and hours only when there are any;
// top director when there is one, else top genre; nothing for an empty year.
export const recapShareParts = (
  recap: Pick<RecapShareSummary, "depth" | "totals" | "topDirectors" | "topGenres">,
): RecapShareParts => ({
  isEmpty: recap.depth === "empty",
  counts: recapCountParts(recap),
  highlight: recapHighlightOf(recap),
});

export const recapShareText = (recap: RecapShareSummary): ShareText => {
  const name = recap.user.displayName;
  const title =
    recapShareTitleKind(recap) === "partial"
      ? `${name}'s ${recap.year} so far`
      : `${name}'s ${recap.year} Interis Wrap`;
  const { isEmpty, counts, highlight } = recapShareParts(recap);
  if (isEmpty) {
    return { title, description: `${name}'s year in film and TV on Interis.` };
  }

  const parts = counts.map((part) => {
    switch (part.kind) {
      case "film":
        return countOf(part.count, "film", "films");
      case "series":
        return countOf(part.count, "series", "series");
      case "hour":
        return countOf(part.count, "hour", "hours");
    }
  });
  const joined = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
  const highlightLabel =
    highlight?.kind === "director"
      ? `Top director: ${highlight.value}`
      : highlight
        ? `Top genre: ${highlight.value}`
        : null;
  return {
    title,
    description: `${joined} on Interis.${highlightLabel ? ` ${highlightLabel}.` : ""}`,
  };
};

export const SHARE_CARD_KINDS = [
  "review",
  "list",
  "profile",
  "movie",
  "serial",
  "recap",
  "recap-story",
] as const;

export type ShareCardKind = (typeof SHARE_CARD_KINDS)[number];
export type ShareCardPathKind = ShareCardKind;

// The card path on the API's origin; each id segment is encoded separately
// (a recap's id is "<username>/<year>").
export const shareCardPath = (
  kind: ShareCardKind,
  id: string | number,
  version?: string,
): string => {
  const encodedId = String(id).split("/").map(encodeURIComponent).join("/");
  const query = version ? `?v=${encodeURIComponent(version)}` : "";
  return `/api/public/og/${kind}/${encodedId}.jpg${query}`;
};
