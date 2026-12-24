import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { server } from "../../../support/msw/server";
import { feedKeys } from "@/features/feed/hooks/useFeed";
import { profileKeys } from "@/features/profile/hooks/useProfile";
import {
  listKeys,
  useAddListItem,
  useRemoveListItem,
  useReorderListItems,
  useToggleListItem,
} from "@/features/lists/hooks/useLists";
import { useUpdateListItemNote } from "@/features/lists/hooks/useListCollaborators";
import type { ListDetail } from "@/features/lists/api";

const baseListDetail: ListDetail = {
  id: "list-1",
  userId: "user-1",
  title: "My List",
  description: null,
  isRanked: false,
  isPublic: true,
  derivedType: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  itemCount: 0,
  items: [],
  likeCount: 0,
  likedByViewer: false,
};

const createClient = (): QueryClient => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(feedKeys.grouped("all"), { pages: [], pageParams: [] });
  queryClient.setQueryData(profileKeys.recentActivity("owner", 20), []);
  queryClient.setQueryData(profileKeys.recentActivity("someone-else", 20), []);
  queryClient.setQueryData(listKeys.detail("list-1"), baseListDetail);
  queryClient.setQueryData(listKeys.userLists("owner"), []);
  queryClient.setQueryData(listKeys.userListsForItem("owner", 550, "movie"), []);
  return queryClient;
};

const wrapperFor = (queryClient: QueryClient) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return Wrapper;
};

const expectFeedInvalidated = (queryClient: QueryClient) => {
  expect(queryClient.getQueryState(feedKeys.grouped("all"))?.isInvalidated).toBe(true);
  expect(queryClient.getQueryState(profileKeys.recentActivity("owner", 20))?.isInvalidated).toBe(true);
  expect(queryClient.getQueryState(profileKeys.recentActivity("someone-else", 20))?.isInvalidated).toBe(false);
};

describe("list item mutations invalidate cached list previews", () => {
  it("invalidates feed and owner activity after adding an item", async () => {
    server.use(
      http.post("*/api/lists/list-1/items", () =>
        HttpResponse.json({ entry: { id: "entry-1" }, derivedType: "movie" }),
      ),
    );
    const queryClient = createClient();
    const { result } = renderHook(() => useAddListItem("list-1", "owner"), {
      wrapper: wrapperFor(queryClient),
    });

    result.current.mutate({
      tmdbId: 550,
      itemType: "movie",
      title: "Fight Club",
      posterPath: null,
      releaseYear: 1999,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expectFeedInvalidated(queryClient);
  });

  it("invalidates feed and owner activity after removing an item", async () => {
    server.use(
      http.delete("*/api/lists/list-1/items/entry-1", () =>
        HttpResponse.json({ success: true, derivedType: "movie" }),
      ),
    );
    const queryClient = createClient();
    const { result } = renderHook(() => useRemoveListItem("list-1", "owner"), {
      wrapper: wrapperFor(queryClient),
    });

    result.current.mutate("entry-1");
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expectFeedInvalidated(queryClient);
  });

  it("invalidates feed, owner activity and list summaries after reordering", async () => {
    server.use(
      http.patch("*/api/lists/list-1/reorder", () => HttpResponse.json({ success: true })),
    );
    const queryClient = createClient();
    const { result } = renderHook(() => useReorderListItems("list-1", "owner"), {
      wrapper: wrapperFor(queryClient),
    });

    result.current.mutate([{ id: "entry-1", position: 1 }]);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expectFeedInvalidated(queryClient);
    expect(queryClient.getQueryState(listKeys.userLists("owner"))?.isInvalidated).toBe(true);
  });

  it("invalidates feed and owner activity after toggling an item from another page", async () => {
    server.use(
      http.post("*/api/lists/list-1/items", () =>
        HttpResponse.json({ entry: { id: "entry-2" }, derivedType: "movie" }),
      ),
    );
    const queryClient = createClient();
    const { result } = renderHook(() => useToggleListItem("owner", 550, "movie"), {
      wrapper: wrapperFor(queryClient),
    });

    result.current.mutate({ listId: "list-1", entryId: null });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expectFeedInvalidated(queryClient);
  });

  it("leaves feed and owner activity valid after a note-only update", async () => {
    server.use(
      http.patch("*/api/lists/list-1/items/entry-1", async ({ request }) => {
        const body = (await request.json()) as { note: string | null };
        return HttpResponse.json({ id: "entry-1", note: body.note });
      }),
    );
    const queryClient = createClient();
    const { result } = renderHook(() => useUpdateListItemNote("list-1"), {
      wrapper: wrapperFor(queryClient),
    });

    result.current.mutate({ itemId: "entry-1", note: "New note" });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(queryClient.getQueryState(feedKeys.grouped("all"))?.isInvalidated).toBe(false);
    expect(queryClient.getQueryState(profileKeys.recentActivity("owner", 20))?.isInvalidated).toBe(false);
  });
});
