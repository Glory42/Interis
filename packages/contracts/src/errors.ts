import { z } from "zod";

export const errorEnvelopeSchema = z
  .object({
    error: z
      .object({
        message: z.string(),
        code: z.string(),
        details: z.unknown().optional(),
      })
      .passthrough(),
  })
  .passthrough();

export type ErrorEnvelope = z.infer<typeof errorEnvelopeSchema>;
