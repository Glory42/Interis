import type { Locale } from "@interis/contracts";
import type { FeedItem } from "@/features/feed/types";
import { translate } from "@/features/locale/i18n";
import { formatRelativeTime } from "@/lib/time";

export type FeedChannel = "movie" | "serial";

export const inferFeedChannel = (item: FeedItem): FeedChannel | null => {
  if (item.movie?.mediaType === "movie") {
    return "movie";
  }

  if (item.movie?.mediaType === "tv") {
    return "serial";
  }

  if (item.metadata.mediaType === "movie") {
    return "movie";
  }

  if (item.metadata.mediaType === "tv") {
    return "serial";
  }

  const attachedMediaType = item.post?.mediaType ?? item.metadata.postMediaType;
  if (attachedMediaType === "movie") {
    return "movie";
  }

  if (attachedMediaType === "tv") {
    return "serial";
  }

  return null;
};

export const feedChannelMeta: Record<
  FeedChannel,
  {
    label: string;
    color: string;
    tint: string;
  }
> = {
  movie: {
    get label() {
      return translate("feed.channels.movie");
    },
    color: "var(--module-movie)",
    tint: "rgba(0, 255, 136, 0.08)",
  },
  serial: {
    get label() {
      return translate("feed.channels.serial");
    },
    color: "var(--module-serial)",
    tint: "rgba(0, 207, 255, 0.08)",
  },
};

export const getRelativeTime = (value: string, locale?: Locale): string => {
  return formatRelativeTime(value, { locale });
};

// "S1E4" for an episode-scoped activity, "Season 1" for a season-scoped
// one, or null for a plain series/movie-level activity.
export const toSeasonEpisodeLabel = (item: FeedItem): string | null => {
  const { seasonNumber, episodeNumber } = item.metadata;
  if (episodeNumber != null && seasonNumber != null) {
    return `S${seasonNumber}E${episodeNumber}`;
  }
  if (seasonNumber != null) {
    return translate("feed.seasonLabel", { number: seasonNumber });
  }
  return null;
};

// Used for quoted "replying to" snippets (the original review/post text),
// which are shown truncated rather than in full.
export const truncateQuote = (text: string, maxLength: number): string =>
  text.length > maxLength ? `${text.slice(0, maxLength - 1).trimEnd()}…` : text;
