import { apiRequest } from "@/lib/api-client";
import { yearReviewSchema, type YearReview, type YearReviewTitle } from "@/types/api";

export type { YearReview, YearReviewTitle };

export const getYearReview = async (
  username: string,
  year: number,
  options: { signal?: AbortSignal } = {},
): Promise<YearReview> => {
  const response = await apiRequest<unknown>(`/api/users/${encodeURIComponent(username)}/year/${year}`, {
    method: "GET",
    signal: options.signal,
  });
  return yearReviewSchema.parse(response);
};
