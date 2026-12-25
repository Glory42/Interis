import {
  shareExcerpt,
  titleWithYear,
  type RecapShareSummary,
  type ShareText,
} from "@interis/core";
import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

// Web-side localized share preview text for route head metadata. Server-side
// cards/link previews use the English @interis/core helpers.
export const localizedMediaShareText = (input: {
  title: string;
  year: number | null;
  overview: string | null;
}): ShareText => ({
  title: titleWithYear(input.title, input.year),
  description: input.overview?.trim()
    ? shareExcerpt(input.overview)
    : translate("share.mediaFallback", { title: input.title }),
});

export const localizedSeasonShareText = (
  input: { title: string; year: number | null; overview: string | null },
  seasonNumber: number,
): ShareText => ({
  title: translate("share.seasonTitle", {
    title: input.title,
    season:
      seasonNumber === 0
        ? translate("share.specialsLabel")
        : translate("share.seasonLabel", { number: seasonNumber }),
  }),
  description: localizedMediaShareText(input).description,
});

export const localizedPersonShareText = (input: {
  name: string;
  role: "actor" | "director";
}): ShareText => ({
  title: input.name,
  description: translate(
    input.role === "actor"
      ? "share.personActor"
      : "share.personDirector",
    { name: input.name },
  ),
});

const countOf = (
  count: number,
  oneKey: "share.recap.filmOne" | "share.recap.seriesOne" | "share.recap.hourOne",
  manyKey: "share.recap.filmMany" | "share.recap.seriesMany" | "share.recap.hourMany",
): string =>
  translate(count === 1 ? oneKey : manyKey, {
    formatted: formatNumber(count),
  });

export const localizedRecapShareText = (recap: RecapShareSummary): ShareText => {
  const name = recap.user.displayName;
  const title = translate(
    recap.isPartialYear ? "share.recap.partialTitle" : "share.recap.fullTitle",
    { name, year: recap.year },
  );
  if (recap.depth === "empty") {
    return {
      title,
      description: translate("share.recap.emptyDescription", { name }),
    };
  }

  const { films, series, hoursWatched } = recap.totals;
  const parts = [countOf(films, "share.recap.filmOne", "share.recap.filmMany")];
  if (series > 0) {
    parts.push(countOf(series, "share.recap.seriesOne", "share.recap.seriesMany"));
  }
  if (hoursWatched > 0) {
    parts.push(countOf(hoursWatched, "share.recap.hourOne", "share.recap.hourMany"));
  }
  const counts =
    parts.length > 1
      ? translate("share.recap.join", {
          first: parts.slice(0, -1).join(", "),
          second: parts.at(-1) ?? "",
        })
      : (parts[0] ?? "");

  const director = recap.topDirectors[0];
  const genre = recap.topGenres[0];
  const highlight = director
    ? translate("share.recap.directorHighlight", { name: director.director })
    : genre
      ? translate("share.recap.genreHighlight", { genre: genre.genre })
      : null;

  return {
    title,
    description: highlight
      ? translate("share.recap.bodyWithHighlight", { counts, highlight })
      : translate("share.recap.bodyNoHighlight", { counts }),
  };
};
