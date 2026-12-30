import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { prefetchStoryCard } from "@/features/interis-wrap/story/story-share";

// Starts the default card render as soon as the wrap is visible; the user's
// later click on Share then hits a warm browser/edge cache.
export const usePrefetchStoryCard = (
  username: string,
  year: number,
  themeId: string | null | undefined,
  enabled = true,
): void => {
  const { i18n } = useTranslation();
  useEffect(() => {
    if (!enabled || !themeId) return;
    prefetchStoryCard(username, year, themeId);
  }, [enabled, i18n.language, themeId, username, year]);
};
