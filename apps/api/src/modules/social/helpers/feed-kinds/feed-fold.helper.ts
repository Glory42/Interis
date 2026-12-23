import type { FeedItem } from "../../types/social-feed.types";

// Shared shape for a folded run of plain Activity items.
export const foldedActivityBase = (items: FeedItem[], day: string) => {
  const [first] = items;
  if (!first) {
    throw new Error("Cannot fold an empty feed run");
  }
  return {
    key: items.map((item) => item.id).join("+"),
    day,
    actor: first.actor,
    createdAt: first.createdAt,
  };
};
