import { z } from "zod";

export const offsetPageMetaSchema = z
  .object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    hasMore: z.boolean(),
    nextPage: z.number().int().nullable(),
  })
  .passthrough();

export const cursorPageSchema = <T extends z.ZodType>(item: T) =>
  z
    .object({
      items: z.array(item),
      nextCursor: z.string().nullable(),
    })
    .passthrough();

export type OffsetPageMeta = z.infer<typeof offsetPageMetaSchema>;
