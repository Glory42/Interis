import type { FollowSuggestion } from "@/features/social/api";
import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

const followerLabel = (count: number) =>
  count === 1
    ? translate("social.suggestionReason.followerOne", { formatted: formatNumber(count) })
    : translate("social.suggestionReason.followerMany", { formatted: formatNumber(count) });

// Why someone is suggested, most specific first.
export const formatSuggestionReason = (
  suggestion: Pick<FollowSuggestion, "sharedCount" | "agreeTitle" | "followerCount">,
): string => {
  const { sharedCount, agreeTitle, followerCount } = suggestion;
  if (agreeTitle && sharedCount > 1)
    return translate("social.suggestionReason.agreesWithCount", {
      title: agreeTitle,
      formatted: formatNumber(sharedCount),
    });
  if (agreeTitle) return translate("social.suggestionReason.agrees", { title: agreeTitle });
  if (sharedCount === 1) return translate("social.suggestionReason.watchedOne");
  if (sharedCount > 1)
    return translate("social.suggestionReason.watchedMany", { formatted: formatNumber(sharedCount) });
  if (followerCount > 0)
    return translate("social.suggestionReason.popular", {
      followers: followerLabel(followerCount),
    });
  return translate("social.suggestionReason.active");
};
