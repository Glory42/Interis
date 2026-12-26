import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { invalidateFollowingFeed } from "@/features/feed/hooks/feed-cache";
import { profileKeys } from "@/features/profile/hooks/useProfile";
import { searchFilms } from "@/features/films/api/requests";
import { searchSeries } from "@/features/tv/api/requests";
import { localizedKey } from "@/features/locale/query-key";
import {
  addListItem,
  createList,
  deleteList,
  getListDetail,
  getUserLists, getUserListsForItem,
  likeList,
  removeListItem,
  reorderListItems,
  unlikeList,
  updateList,
  type ListDetail,
  type ListSummary,
} from "@/features/lists/api";

export const listKeys = {
  all: ["lists"] as const,
  userLists: (username: string) => localizedKey("lists", "user", username),
  userListsForItems: (username: string) =>
    localizedKey("lists", "user", username, "item"),
  userListsForItem: (username: string, tmdbId: number, itemType: string) =>
    localizedKey("lists", "user", username, "item", tmdbId, itemType),
  detail: (listId: string) => localizedKey("lists", "detail", listId),
  formSearch: (kind: "movies" | "series", query: string) =>
    localizedKey("lists", "formSearch", kind, query),
};

// Feeds show a list's current title, and hide it while it's private.
const invalidateListActivity = (queryClient: QueryClient, ownerUsername: string) =>
  Promise.all([
    invalidateFollowingFeed(queryClient),
    queryClient.invalidateQueries({ queryKey: profileKeys.recentActivityRoot(ownerUsername) }),
  ]);

const FORM_SEARCH_MIN_QUERY_LENGTH = 2;
const FORM_SEARCH_STALE_TIME_MS = 30_000;

// A like shows on the list's own detail and in the liker's liked-lists tab.
const invalidateListLike = (queryClient: QueryClient, listId: string, viewerUsername?: string) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) }),
    ...(viewerUsername
      ? [queryClient.invalidateQueries({ queryKey: profileKeys.likedLists(viewerUsername) })]
      : []),
  ]);

export const useListFormSearchFilms = (query: string) =>
  useQuery({
    queryKey: listKeys.formSearch("movies", query),
    queryFn: ({ signal }) => searchFilms(query, { signal }),
    enabled: query.trim().length >= FORM_SEARCH_MIN_QUERY_LENGTH,
    staleTime: FORM_SEARCH_STALE_TIME_MS,
  });

export const useListFormSearchSeries = (query: string) =>
  useQuery({
    queryKey: listKeys.formSearch("series", query),
    queryFn: ({ signal }) => searchSeries(query, { signal }),
    enabled: query.trim().length >= FORM_SEARCH_MIN_QUERY_LENGTH,
    staleTime: FORM_SEARCH_STALE_TIME_MS,
  });

export const useUserLists = (username: string, enabled = true) =>
  useQuery({
    queryKey: listKeys.userLists(username),
    queryFn: ({ signal }) => getUserLists(username, { signal }),
    enabled: enabled && username.trim().length > 0,
  });

export const useUserListsForItem = (
  username: string,
  tmdbId: number,
  itemType: "movie" | "serial",
  enabled = true,
) =>
  useQuery({
    queryKey: listKeys.userListsForItem(username, tmdbId, itemType),
    queryFn: ({ signal }) =>
      getUserListsForItem(username, tmdbId, itemType, { signal }),
    enabled: enabled && username.trim().length > 0 && tmdbId > 0,
  });

export const useListDetail = (listId: string, enabled = true) =>
  useQuery({
    queryKey: listKeys.detail(listId),
    queryFn: ({ signal }) => getListDetail(listId, { signal }),
    enabled: enabled && listId.trim().length > 0,
  });

export const useCreateList = (ownerUsername: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorToast: t("lists.toasts.createError") },
    mutationFn: createList,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: listKeys.userLists(ownerUsername),
        }),
        queryClient.invalidateQueries({
          queryKey: profileKeys.detail(ownerUsername),
        }),
        invalidateListActivity(queryClient, ownerUsername),
      ]);
    },
  });
};

export const useUpdateList = (listId: string, ownerUsername: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  return useMutation({
    meta: { errorToast: t("lists.toasts.updateError") },
    mutationFn: (data: Parameters<typeof updateList>[1]) =>
      updateList(listId, data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) }),
        queryClient.invalidateQueries({
          queryKey: listKeys.userLists(ownerUsername),
        }),
        invalidateListActivity(queryClient, ownerUsername),
      ]);
    },
  });
};

export const useDeleteList = (listId: string, ownerUsername: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deleteList(listId),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: listKeys.detail(listId) });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: listKeys.userLists(ownerUsername),
        }),
        queryClient.invalidateQueries({
          queryKey: profileKeys.detail(ownerUsername),
        }),
        invalidateListActivity(queryClient, ownerUsername),
      ]);
    },
  });
};

export const useAddListItem = (listId: string, ownerUsername: string) => {
  const queryClient = useQueryClient();
  const queryKey = listKeys.detail(listId);

  return useMutation({
    mutationFn: (data: {
      tmdbId: number;
      itemType: "movie" | "serial";
      title: string;
      posterPath: string | null; releaseYear: number | null; note?: string;
    }) => addListItem(listId, { tmdbId: data.tmdbId, itemType: data.itemType, note: data.note }),
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ListDetail>(queryKey);

      if (previous) {
        queryClient.setQueryData<ListDetail>(queryKey, {
          ...previous,
          itemCount: previous.itemCount + 1,
          items: [
            ...previous.items,
            {
              id: `optimistic-${data.itemType}-${data.tmdbId}`,
              position: previous.items.length,
              itemType: data.itemType,
              note: null,
              tmdbId: data.tmdbId,
              title: data.title,
              posterPath: data.posterPath,
              releaseYear: data.releaseYear,
              ownerRating: null, credit: null, addedBy: null,
              translationFallback: false,
            },
          ],
        });
      }

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: listKeys.userLists(ownerUsername) }),
        queryClient.invalidateQueries({ queryKey: listKeys.userListsForItems(ownerUsername), exact: false }),
        invalidateListActivity(queryClient, ownerUsername),
      ]);
    },
  });
};

export const useRemoveListItem = (listId: string, ownerUsername: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => removeListItem(listId, itemId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) }),
        queryClient.invalidateQueries({ queryKey: listKeys.userLists(ownerUsername) }),
        queryClient.invalidateQueries({ queryKey: listKeys.userListsForItems(ownerUsername), exact: false }),
        invalidateListActivity(queryClient, ownerUsername),
      ]);
    },
  });
};

export const useReorderListItems = (listId: string, ownerUsername: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: Array<{ id: string; position: number }>) =>
      reorderListItems(listId, items),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) }),
        queryClient.invalidateQueries({ queryKey: listKeys.userLists(ownerUsername) }),
        invalidateListActivity(queryClient, ownerUsername),
      ]);
    },
  });
};

export const useLikeList = (listId: string, viewerUsername?: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const queryKey = listKeys.detail(listId);

  return useMutation({
    meta: { errorToast: t("lists.toasts.likeError") },
    mutationFn: () => likeList(listId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ListDetail>(queryKey);
      if (previous) {
        queryClient.setQueryData<ListDetail>(queryKey, {
          ...previous,
          likedByViewer: true,
          likeCount: previous.likedByViewer ? previous.likeCount : previous.likeCount + 1,
        });
      }

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: () => invalidateListLike(queryClient, listId, viewerUsername),
  });
};

export const useUnlikeList = (listId: string, viewerUsername?: string) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const queryKey = listKeys.detail(listId);

  return useMutation({
    meta: { errorToast: t("lists.toasts.unlikeError") },
    mutationFn: () => unlikeList(listId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ListDetail>(queryKey);
      if (previous) {
        queryClient.setQueryData<ListDetail>(queryKey, {
          ...previous,
          likedByViewer: false,
          likeCount: previous.likedByViewer
            ? Math.max(previous.likeCount - 1, 0)
            : previous.likeCount,
        });
      }

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: () => invalidateListLike(queryClient, listId, viewerUsername),
  });
};

export const useToggleListItem = (
  ownerUsername: string,
  tmdbId: number,
  itemType: "movie" | "serial",
) => {
  const queryClient = useQueryClient();
  const queryKey = listKeys.userListsForItem(ownerUsername, tmdbId, itemType);

  return useMutation({
    mutationFn: async ({
      listId,
      entryId,
    }: {
      listId: string;
      entryId: string | null | undefined;
    }): Promise<void> => {
      if (entryId) {
        await removeListItem(listId, entryId);
      } else {
        await addListItem(listId, { tmdbId, itemType });
      }
    },
    onMutate: async ({ listId, entryId }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ListSummary[]>(queryKey);
      const isRemoving = Boolean(entryId);

      queryClient.setQueryData<ListSummary[]>(
        queryKey,
        (old) =>
          old?.map((list) =>
            list.id === listId
              ? { ...list, containsItem: !isRemoving, entryId: isRemoving ? null : list.entryId }
              : list,
          ) ?? old,
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: async (_data, { listId }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) }),
        queryClient.invalidateQueries({ queryKey: listKeys.userLists(ownerUsername) }),
        queryClient.invalidateQueries({ queryKey }),
        invalidateListActivity(queryClient, ownerUsername),
      ]);
    },
  });
};
