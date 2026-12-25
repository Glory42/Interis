import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  getPersonCredits,
  getPersonDetailBySlug,
  PERSON_CREDITS_PAGE_SIZE,
} from "@/features/people/api";
import type {
  CreditMediaTab,
  CreditOrder,
  CreditRoleTab,
  PersonRouteRole,
} from "@/features/people/shared";
import { localizedKey } from "@/features/locale/query-key";

export const peopleKeys = {
  all: ["people"] as const,
  detail: (role: PersonRouteRole, slug: string) =>
    localizedKey("people", "detail", role, slug),
  credits: (
    role: PersonRouteRole,
    slug: string,
    media: CreditMediaTab,
    type: CreditRoleTab,
    order: CreditOrder,
  ) => localizedKey("people", "credits", role, slug, media, type, order),
};

// TMDB person data, no viewer state: changes far less often than a session lasts.
const PERSON_STALE_TIME_MS = 30 * 60_000;

export const usePersonDetail = (
  role: PersonRouteRole,
  slug: string,
  enabled = true,
) =>
  useQuery({
    queryKey: peopleKeys.detail(role, slug),
    queryFn: ({ signal }) => getPersonDetailBySlug(role, slug, { signal }),
    staleTime: PERSON_STALE_TIME_MS,
    enabled,
  });

export const usePersonCredits = (
  role: PersonRouteRole,
  slug: string,
  view: { media: CreditMediaTab; type: CreditRoleTab; order: CreditOrder },
  enabled = true,
) =>
  useInfiniteQuery({
    queryKey: peopleKeys.credits(role, slug, view.media, view.type, view.order),
    queryFn: ({ pageParam, signal }) =>
      getPersonCredits(role, slug, { ...view, offset: pageParam }, { signal }),
    staleTime: PERSON_STALE_TIME_MS,
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, page) => sum + page.items.length, 0);
      return lastPage.items.length === PERSON_CREDITS_PAGE_SIZE && loaded < lastPage.total
        ? loaded
        : undefined;
    },
    select: (data) => data.pages.flatMap((page) => page.items),
    enabled,
  });
