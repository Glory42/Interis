import { FEED_KINDS } from "./feed-kinds/feed-kind.registry";
import { toDayKey } from "@interis/core";
import type { FeedRow, FeedTitleGroup, GroupedFeedEntry } from "../types/social-feed.types";

const entryCreatedAt = (entry: GroupedFeedEntry): Date =>
  entry.kind === "title" ? entry.createdAt : entry.item.createdAt;

const entryId = (entry: GroupedFeedEntry): string => (entry.kind === "title" ? entry.id : entry.item.id);

const isOnly = (group: FeedTitleGroup, action: "liked" | "watchlisted"): boolean =>
  group[action] &&
  !(action === "liked" ? group.watchlisted : group.liked) &&
  !group.watched &&
  group.rating === null &&
  !group.review;

type EntryFoldRule = {
  key: string;
  buildRow: (run: GroupedFeedEntry[], day: string) => FeedRow;
};

// Title-group entries (likes, watchlist adds, one show's episodes) fold as
// title-group runs; plain activities delegate to their FeedKind's fold policy.
const titleFoldRule = (entry: FeedTitleGroup, day: string): EntryFoldRule | null => {
  const scope = `${entry.actor.id}:${day}`;
  let key: string | null = null;
  if (entry.seasonNumber !== null && !entry.review) {
    key = `episodes:${scope}:${entry.movie.mediaType}:${entry.movie.tmdbId}`;
  } else if (isOnly(entry, "liked")) {
    key = `liked:${scope}`;
  } else if (isOnly(entry, "watchlisted")) {
    key = `watchlisted:${scope}`;
  }
  if (key === null) return null;

  return {
    key,
    buildRow: (run, runDay) => {
      const keyOfRun = run.map(entryId).join("+");
      const groups = run.flatMap((runEntry) => (runEntry.kind === "title" ? [runEntry] : []));
      const [first] = groups;
      if (!first) {
        throw new Error("Cannot fold a title run with no title entries");
      }
      if (first.seasonNumber !== null) {
        return { kind: "episodes", key: keyOfRun, day: runDay, actor: first.actor, movie: first.movie, groups };
      }
      const action = first.liked ? "liked" : "watchlisted";
      return {
        kind: "titles",
        key: keyOfRun,
        day: runDay,
        action,
        actor: first.actor,
        titles: groups.map((group) => group.movie),
      };
    },
  };
};

const entryFoldRule = (entry: GroupedFeedEntry, day: string): EntryFoldRule | null => {
  if (entry.kind === "title") {
    return titleFoldRule(entry, day);
  }
  const policy = FEED_KINDS[entry.item.kind].fold;
  if (!policy) return null;
  const key = policy.key(entry.item, day);
  if (key === null) return null;
  return {
    key,
    buildRow: (run, runDay) => {
      const items = run.flatMap((runEntry) => (runEntry.kind === "activity" ? [runEntry.item] : []));
      return policy.buildRow(items, runDay);
    },
  };
};

const toRow = (entry: GroupedFeedEntry, day: string): FeedRow =>
  entry.kind === "title"
    ? { kind: "title", key: entry.id, day, group: entry }
    : { kind: "activity", key: entry.item.id, day, item: entry.item };

// Entries arrive newest first; a same-day run sharing a fold key becomes one row,
// and a run of one keeps its own row. The kind owns its fold key and row builder.
export const foldFeedEntries = (entries: GroupedFeedEntry[], timeZone: string): FeedRow[] => {
  const dayEntries = entries.map((entry) => ({ entry, day: toDayKey(entryCreatedAt(entry), timeZone) }));
  const rows: FeedRow[] = [];
  let index = 0;

  while (index < dayEntries.length) {
    const current = dayEntries[index];
    if (!current) break;

    const rule = entryFoldRule(current.entry, current.day);
    let end = index + 1;
    while (rule !== null && end < dayEntries.length) {
      const next = dayEntries[end];
      if (!next) break;
      const nextRule = entryFoldRule(next.entry, next.day);
      if (!nextRule || nextRule.key !== rule.key) break;
      end += 1;
    }

    const run = dayEntries.slice(index, end).map((item) => item.entry);
    const [firstRun] = run;
    if (firstRun) {
      rows.push(run.length > 1 && rule ? rule.buildRow(run, current.day) : toRow(firstRun, current.day));
    }
    index = end;
  }

  return rows;
};
