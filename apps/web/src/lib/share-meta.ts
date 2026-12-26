import {
  shareCardPathForLocale,
  type ShareCardPathKind,
  type ShareText,
} from "@interis/core";
import { getActiveLocale } from "@/features/locale/locale-store";

// Web-side adapters for share metadata: the preview wording and card paths live in
// @interis/core; only the API origin, URL versioning and router head shape are web-specific.

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export type { ShareText };

// The API's generated 1200×630 card; `updatedAt` versions it like the API's own meta does.
// A recap's id is "<username>/<year>". Turkish opts in through ?locale=tr; English stays exact.
export const shareCardUrl = (
  kind: ShareCardPathKind,
  id: string | number,
  updatedAt?: string,
): string => {
  const seconds = updatedAt ? Math.floor(Date.parse(updatedAt) / 1000) : Number.NaN;
  const version = Number.isFinite(seconds) ? seconds.toString(36) : undefined;
  return `${API_BASE_URL}${shareCardPathForLocale(kind, id, version, getActiveLocale())}`;
};

// The head() meta entries for a shareable page.
export const shareHeadMeta = (text: ShareText, options: { image: string | null; ogType: string }) => [
  { title: `${text.title} — Interis` },
  { name: "description", content: text.description },
  { property: "og:title", content: text.title },
  { property: "og:description", content: text.description },
  { property: "og:type", content: options.ogType },
  { property: "og:image", content: options.image ?? "/og-image.png" },
  { name: "twitter:card", content: "summary_large_image" },
  { name: "twitter:title", content: text.title },
  { name: "twitter:description", content: text.description },
  { name: "twitter:image", content: options.image ?? "/og-image.png" },
];
