import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { LOCALES, type Locale } from "@interis/contracts";
import { getActiveLocale } from "./locale-store";

// Every locale-dependent key reads [domain, locale, ...parts], so a switch can
// find and drop just the old locale's entries and keep unrelated keys stable.
export const localizedKey = <TParts extends readonly unknown[]>(
  domain: string,
  ...parts: TParts
): readonly [string, Locale, ...TParts] =>
  [domain, getActiveLocale(), ...parts] as const;

export const isLocaleScopedQueryKey = (
  queryKey: readonly unknown[],
): boolean =>
  queryKey.length >= 2 &&
  typeof queryKey[1] === "string" &&
  (LOCALES as readonly string[]).includes(queryKey[1]);

export const localeQueryPredicate = (
  locale: Locale,
): ((query: { queryKey: QueryKey }) => boolean) => {
  return (query) => query.queryKey[1] === locale;
};

export const applyLocaleSwitchToQueryCache = (
  queryClient: QueryClient,
  previousLocale: Locale,
  nextLocale: Locale,
): void => {
  const previousPredicate = localeQueryPredicate(previousLocale);
  const nextPredicate = localeQueryPredicate(nextLocale);
  const previousFilters = { queryKey: [], predicate: previousPredicate };

  void queryClient.cancelQueries(previousFilters);
  queryClient.removeQueries(previousFilters);
  void queryClient.invalidateQueries({
    queryKey: [],
    predicate: nextPredicate,
  });
};
