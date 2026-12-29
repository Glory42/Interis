import { z } from "zod";

import {
  INTERIS_WRAP_MIN_YEAR,
  currentInterisWrapYear,
  isValidInterisWrapYear,
} from "@interis/core";

export { INTERIS_WRAP_MIN_YEAR, currentInterisWrapYear };

// Checked at request time so the upper bound moves with the calendar.
export const InterisWrapParamsSchema = z.object({
  username: z.string().min(1).max(64),
  year: z.coerce
    .number()
    .int()
    .min(INTERIS_WRAP_MIN_YEAR)
    .refine((year) => isValidInterisWrapYear(year), { message: "Year is in the future" }),
});
