import { useQuery } from "@tanstack/react-query";
import { localizedKey } from "@/features/locale/query-key";
import { getInterisWrap } from "@/features/interis-wrap/api";

export const interisWrapKeys = {
  detail: (username: string, year: number) =>
    localizedKey("interis-wrap", username, year),
};

export const useInterisWrap = (username: string, year: number) =>
  useQuery({
    queryKey: interisWrapKeys.detail(username, year),
    queryFn: ({ signal }) => getInterisWrap(username, year, { signal }),
    enabled: username.trim().length > 0,
  });
