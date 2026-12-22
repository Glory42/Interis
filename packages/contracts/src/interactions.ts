import { z } from "zod";

const ratingSchema = z.number().min(0.5).max(10).multipleOf(0.5);

export const updateInteractionInputSchema = z
  .object({
    liked: z.boolean().optional(),
    watchlisted: z.boolean().optional(),
    rating: ratingSchema.nullable().optional(),
    watched: z.boolean().optional(),
  })
  .refine(
    (payload) =>
      payload.liked !== undefined ||
      payload.watchlisted !== undefined ||
      payload.rating !== undefined ||
      payload.watched !== undefined,
    { message: "At least one of liked, watchlisted, rating, or watched must be provided" },
  );

export const updateSeriesInteractionInputSchema = z
  .object({
    liked: z.boolean().optional(),
    watchlisted: z.boolean().optional(),
    rating: ratingSchema.nullable().optional(),
    watched: z.boolean().optional(),
    watchStatus: z.enum(["watching", "completed", "dropped", "planned"]).nullable().optional(),
  })
  .refine(
    (payload) =>
      payload.liked !== undefined ||
      payload.watchlisted !== undefined ||
      payload.rating !== undefined ||
      payload.watched !== undefined ||
      payload.watchStatus !== undefined,
    { message: "At least one interaction field must be provided" },
  );

export const mediaInteractionStateSchema = z
  .object({
    liked: z.boolean(),
    watchlisted: z.boolean(),
    rating: ratingSchema.nullable(),
    watched: z.boolean(),
  })
  .passthrough();

export const seriesInteractionStateSchema = mediaInteractionStateSchema
  .extend({ watchStatus: z.string().nullable() })
  .passthrough();

export type UpdateInteractionInput = z.infer<typeof updateInteractionInputSchema>;
export type UpdateSeriesInteractionInput = z.infer<typeof updateSeriesInteractionInputSchema>;
export type MediaInteractionState = z.infer<typeof mediaInteractionStateSchema>;
export type SeriesInteractionState = z.infer<typeof seriesInteractionStateSchema>;
