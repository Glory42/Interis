import { z } from "zod";

import { YEAR_REVIEW_MIN_YEAR, currentYearReviewYear } from "@interis/core";

export { YEAR_REVIEW_MIN_YEAR, currentYearReviewYear };

// Checked at request time so the upper bound moves with the calendar.
export const YearReviewParamsSchema = z.object({
  username: z.string().min(1).max(64),
  year: z.coerce
    .number()
    .int()
    .min(YEAR_REVIEW_MIN_YEAR)
    .refine((year) => year <= currentYearReviewYear(), { message: "Year is in the future" }),
});
