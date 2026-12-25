import { z } from "zod";

export const AdminRefreshOldestSchema = z.object({
  kind: z.enum(["movie", "serial"]),
});

export const AdminBackfillTranslationsSchema = z.object({
  kind: z.enum(["movie", "serial"]),
  limit: z.number().int().min(1).max(25).optional(),
});
