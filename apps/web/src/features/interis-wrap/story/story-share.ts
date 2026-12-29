import { shareCardUrl } from "@/lib/share-meta";

export const storyCardUrl = (username: string, year: number, theme?: string) => {
  const base = shareCardUrl("recap-story", `${username}/${year}`);
  if (!theme) return base;
  return `${base}${base.includes("?") ? "&" : "?"}theme=${encodeURIComponent(theme)}`;
};
