import { useQuery } from "@tanstack/react-query";
import { localizedKey } from "@/features/locale/query-key";
import { searchTitles } from "@/features/search/api";

export const searchKeys = {
  titles: (query: string) => localizedKey("search", "titles", query),
};

export const useTitleSearch = (query: string) =>
  useQuery({
    queryKey: searchKeys.titles(query),
    queryFn: ({ signal }) => searchTitles(query, { signal }),
    enabled: query.trim().length >= 2,
  });
