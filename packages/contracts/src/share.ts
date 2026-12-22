import { z } from "zod";

export const SHARE_META_KINDS = [
  "review",
  "profile",
  "list",
  "film",
  "series",
  "season",
  "person",
  "recap",
] as const;

export const shareMetaKindSchema = z.enum(SHARE_META_KINDS);

// The compact meta /api/public/meta/* returns, read by the web app's Pages
// Function and link-preview bots.
export const shareMetaSchema = z.object({
  kind: shareMetaKindSchema,
  ogType: z.string(),
  title: z.string(),
  description: z.string(),
  // A path on the API's origin for generated cards, an absolute URL otherwise, or null.
  image: z.string().nullable(),
  // The page's canonical path on the web app's origin.
  path: z.string().startsWith("/"),
});

export type ShareMeta = z.infer<typeof shareMetaSchema>;
