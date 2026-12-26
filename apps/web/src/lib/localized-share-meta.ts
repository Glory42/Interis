import {
  listShareParts,
  mediaShareParts,
  personShareParts,
  profileShareParts,
  recapShareParts,
  recapShareTitleKind,
  reviewShareParts,
  seasonShareSeason,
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
}): ShareText => {
  const { title, excerpt } = mediaShareParts(input);
  return {
    title,
    description: excerpt ?? translate("share.mediaFallback", { title: input.title }),
  };
};

export const localizedSeasonShareText = (
  input: { title: string; year: number | null; overview: string | null },
  seasonNumber: number,
): ShareText => {
  const season = seasonShareSeason(seasonNumber);
  return {
    title: translate("share.seasonTitle", {
      title: input.title,
      season: season.specials
        ? translate("share.specialsLabel")
        : translate("share.seasonLabel", { number: season.number }),
    }),
    description: localizedMediaShareText(input).description,
  };
};

export const localizedPersonShareText = (input: {
  name: string;
  role: "actor" | "director";
}): ShareText => {
  const { title, role } = personShareParts(input);
  return {
    title,
    description: translate(
      role === "actor"
        ? "share.personActor"
        : "share.personDirector",
      { name: input.name },
    ),
  };
};

export const localizedReviewShareText = (input: {
  authorName: string;
  mediaTitle: string;
  content: string;
  containsSpoilers: boolean;
}): ShareText => {
  const parts = reviewShareParts(input);
  return {
    title: translate("reviews.share.title", {
      author: parts.authorName,
      title: parts.mediaTitle,
    }),
    description: parts.containsSpoilers
      ? translate("reviews.share.spoilersDescription", {
          title: parts.mediaTitle,
        })
      : (parts.excerpt ?? ""),
  };
};

export const localizedProfileShareText = (input: {
  username: string;
  displayName: string;
  bio: string | null;
}): ShareText => {
  const parts = profileShareParts(input);
  return {
    title: parts.title,
    description:
      parts.bioExcerpt ??
      translate("profile.head.journalDescription", {
        name: input.displayName,
      }),
  };
};

export const localizedListShareText = (input: {
  title: string;
  ownerName: string;
  description: string | null;
  entryCount: number;
}): ShareText => {
  const parts = listShareParts(input);
  return {
    title: translate("profile.listShare.title", {
      title: parts.title,
      owner: parts.ownerName,
    }),
    description:
      parts.excerpt ??
      translate(
        parts.entryCount === 1
          ? "profile.listShare.descriptionOne"
          : "profile.listShare.descriptionMany",
        {
          formatted: formatNumber(parts.entryCount),
          name: parts.ownerName,
        },
      ),
  };
};

const countOf = (
  count: number,
  kind: "film" | "series" | "hour",
): string => {
  const keys = {
    film: { one: "share.recap.filmOne", many: "share.recap.filmMany" },
    series: { one: "share.recap.seriesOne", many: "share.recap.seriesMany" },
    hour: { one: "share.recap.hourOne", many: "share.recap.hourMany" },
  } as const;
  const key = keys[kind];
  return translate(count === 1 ? key.one : key.many, {
    formatted: formatNumber(count),
  });
};

export const localizedRecapShareText = (recap: RecapShareSummary): ShareText => {
  const name = recap.user.displayName;
  const title = translate(
    recapShareTitleKind(recap) === "partial"
      ? "share.recap.partialTitle"
      : "share.recap.fullTitle",
    { name, year: recap.year },
  );
  const { isEmpty, counts: countParts, highlight } = recapShareParts(recap);
  if (isEmpty) {
    return {
      title,
      description: translate("share.recap.emptyDescription", { name }),
    };
  }

  const parts = countParts.map((part) => countOf(part.count, part.kind));
  const counts =
    parts.length > 1
      ? translate("share.recap.join", {
          first: parts.slice(0, -1).join(", "),
          second: parts.at(-1) ?? "",
        })
      : (parts[0] ?? "");

  const highlightText = highlight
    ? highlight.kind === "director"
      ? translate("share.recap.directorHighlight", { name: highlight.value })
      : translate("share.recap.genreHighlight", { genre: highlight.value })
    : null;

  return {
    title,
    description: highlightText
      ? translate("share.recap.bodyWithHighlight", { counts, highlight: highlightText })
      : translate("share.recap.bodyNoHighlight", { counts }),
  };
};
