import {
  listShareTextForLocale,
  mediaShareTextForLocale,
  personShareTextForLocale,
  profileShareTextForLocale,
  recapShareTextForLocale,
  reviewShareTextForLocale,
  seasonShareTextForLocale,
  type RecapShareSummary,
  type ShareText,
} from "@interis/core";
import { getActiveLocale } from "@/features/locale/locale-store";

// Web route head share preview text. Delegates to the same locale-aware
// @interis/core builders as the server's link previews and share cards, so
// route metadata and API responses never fork their copy.
export const localizedMediaShareText = (input: {
  title: string;
  year: number | null;
  overview: string | null;
}): ShareText => mediaShareTextForLocale(input, getActiveLocale());

export const localizedSeasonShareText = (
  input: { title: string; year: number | null; overview: string | null },
  seasonNumber: number,
): ShareText => seasonShareTextForLocale(input, seasonNumber, getActiveLocale());

export const localizedPersonShareText = (input: {
  name: string;
  role: "actor" | "director";
}): ShareText => personShareTextForLocale(input, getActiveLocale());

export const localizedReviewShareText = (input: {
  authorName: string;
  mediaTitle: string;
  content: string;
  containsSpoilers: boolean;
}): ShareText => reviewShareTextForLocale(input, getActiveLocale());

export const localizedProfileShareText = (input: {
  username: string;
  displayName: string;
  bio: string | null;
}): ShareText => profileShareTextForLocale(input, getActiveLocale());

export const localizedListShareText = (input: {
  title: string;
  ownerName: string;
  description: string | null;
  entryCount: number;
}): ShareText => listShareTextForLocale(input, getActiveLocale());

export const localizedRecapShareText = (recap: RecapShareSummary): ShareText =>
  recapShareTextForLocale(recap, getActiveLocale());
