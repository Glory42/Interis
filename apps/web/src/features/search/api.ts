import { apiRequest } from "@/lib/api-client";
import type { QueryRequestOptions } from "@/features/films/api";
import {
  unifiedSearchResultSchema,
  type UnifiedSearchResult,
} from "@/types/api";

export { unifiedSearchResultSchema, type UnifiedSearchResult };

const unifiedSearchResponseSchema = unifiedSearchResultSchema.array();

export const searchTitles = async (
  query: string,
  options: QueryRequestOptions = {},
): Promise<UnifiedSearchResult[]> => {
  const normalizedQuery = query.trim();
  if (normalizedQuery.length === 0) {
    return [];
  }

  const response = await apiRequest<unknown>(
    `/api/search?query=${encodeURIComponent(normalizedQuery)}`,
    { method: "GET", signal: options.signal },
  );

  return unifiedSearchResponseSchema.parse(response);
};
