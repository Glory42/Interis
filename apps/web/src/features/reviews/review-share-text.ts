import { reviewShareParts } from "@interis/core";
import { translate } from "@/features/locale/i18n";

// Localized route head text for a review; the English core helper backs link previews.
export const formatReviewShareText = (input: {
  authorName: string;
  mediaTitle: string;
  content: string;
  containsSpoilers: boolean;
}): { title: string; description: string } => {
  const parts = reviewShareParts(input);
  const title = translate("reviews.share.title", {
    author: parts.authorName,
    title: parts.mediaTitle,
  });
  const description = parts.containsSpoilers
    ? translate("reviews.share.spoilersDescription", { title: parts.mediaTitle })
    : (parts.excerpt ?? "");
  return { title, description };
};
