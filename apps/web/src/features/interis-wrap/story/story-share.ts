import { shareCardUrl } from "@/lib/share-meta";

// Bump when a card render change must bypass CDN/browser caches holding an older
// image (or a cached render failure) for the same story URL.
const STORY_CARD_REVISION = "2";
const prefetchedUrls = new Set<string>();

export const storyCardUrl = (username: string, year: number, theme?: string) => {
  const base = shareCardUrl("recap-story", `${username}/${year}`);
  const separator = base.includes("?") ? "&" : "?";
  const withRevision = `${base}${separator}rev=${STORY_CARD_REVISION}`;
  if (!theme) return withRevision;
  return `${withRevision}&theme=${encodeURIComponent(theme)}`;
};

// Warm the browser/CDN cache with the default share card while the wrap is on
// screen, so opening the share dialog shows the card immediately.
export const prefetchStoryCard = (username: string, year: number, theme?: string): void => {
  if (typeof Image === "undefined") return;
  const url = storyCardUrl(username, year, theme);
  if (prefetchedUrls.has(url)) return;
  prefetchedUrls.add(url);
  const image = new Image();
  image.decoding = "async";
  image.fetchPriority = "low";
  image.onerror = () => {
    prefetchedUrls.delete(url);
  };
  image.src = url;
};
