import { apiRequest } from "@/lib/api-client";
import { interisWrapSchema, type InterisWrap, type InterisWrapTitle } from "@/types/api";

export type { InterisWrap, InterisWrapTitle };

export const getInterisWrap = async (
  username: string,
  year: number,
  options: { signal?: AbortSignal } = {},
): Promise<InterisWrap> => {
  const response = await apiRequest<unknown>(`/api/users/${encodeURIComponent(username)}/year/${year}`, {
    method: "GET",
    signal: options.signal,
  });
  return interisWrapSchema.parse(response);
};
