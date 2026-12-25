import { useQuery } from "@tanstack/react-query";
import { localizedKey } from "@/features/locale/query-key";
import { getDetailedStats } from "@/features/profile/stats-api";

export const profileStatsKeys = {
  detail: (username: string) =>
    localizedKey("profile", "stats-detailed", username),
};

export const useDetailedStats = (username: string, enabled = true) =>
  useQuery({
    queryKey: profileStatsKeys.detail(username),
    queryFn: ({ signal }) => getDetailedStats(username, { signal }),
    // A heavy aggregate; the viewer's own logs refresh it through mediaRefreshKeys.
    staleTime: 10 * 60_000,
    enabled: enabled && username.trim().length > 0,
  });
