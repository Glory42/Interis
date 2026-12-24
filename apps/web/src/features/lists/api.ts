import { apiRequest, type QueryRequestOptions } from "@/lib/api-client";
import {
  addListItemInputSchema,
  addListItemResponseSchema,
  createListInputSchema,
  listBaseSchema,
  listDetailSchema,
  listLikeResponseSchema,
  listSummarySchema,
  removeListItemResponseSchema,
  updateListItemNoteInputSchema,
  updateListItemNoteResponseSchema,
  updateListInputSchema,
  type AddListItemInput,
  type CreateListInput,
  type ListBase,
  type ListCollaborator,
  type ListDetail,
  type ListRole,
  type ListSummary,
  type UpdateListInput,
} from "@/types/api";

export type { ListSummary, ListDetail, ListBase, ListRole, ListCollaborator };

export const getUserLists = async (
  username: string,
  options: QueryRequestOptions = {},
): Promise<ListSummary[]> => {
  const response = await apiRequest<unknown>(
    `/api/users/${encodeURIComponent(username)}/lists`,
    { method: "GET", signal: options.signal },
  );
  return listSummarySchema.array().parse(response);
};

export const getUserListsForItem = async (
  username: string,
  tmdbId: number,
  itemType: "movie" | "serial",
  options: QueryRequestOptions = {},
): Promise<ListSummary[]> => {
  const params = new URLSearchParams({ tmdbId: String(tmdbId), itemType });
  const response = await apiRequest<unknown>(
    `/api/users/${encodeURIComponent(username)}/lists?${params.toString()}`,
    { method: "GET", signal: options.signal },
  );
  return listSummarySchema.array().parse(response);
};

export const getListDetail = async (
  listId: string,
  options: QueryRequestOptions = {},
): Promise<ListDetail> => {
  const response = await apiRequest<unknown>(
    `/api/lists/${encodeURIComponent(listId)}`,
    { method: "GET", signal: options.signal },
  );
  return listDetailSchema.parse(response);
};

export const createList = async (data: CreateListInput): Promise<ListBase> => {
  const payload = createListInputSchema.parse(data);
  const response = await apiRequest<unknown, CreateListInput>("/api/lists", {
    method: "POST",
    body: payload,
  });
  return listBaseSchema.parse(response);
};

export const updateList = async (listId: string, data: UpdateListInput): Promise<ListBase> => {
  const payload = updateListInputSchema.parse(data);
  const response = await apiRequest<unknown, UpdateListInput>(
    `/api/lists/${encodeURIComponent(listId)}`,
    { method: "PATCH", body: payload },
  );
  return listBaseSchema.parse(response);
};

export const deleteList = async (listId: string): Promise<void> => {
  await apiRequest<unknown>(`/api/lists/${encodeURIComponent(listId)}`, {
    method: "DELETE",
  });
};

export const addListItem = async (
  listId: string,
  data: AddListItemInput,
): Promise<{ entry: { id: string }; derivedType: string | null }> => {
  const payload = addListItemInputSchema.parse(data);
  const response = await apiRequest<unknown, AddListItemInput>(
    `/api/lists/${encodeURIComponent(listId)}/items`,
    { method: "POST", body: payload },
  );
  return addListItemResponseSchema.parse(response);
};

export const removeListItem = async (
  listId: string,
  itemId: string,
): Promise<{ success: true; derivedType: string | null }> => {
  const response = await apiRequest<unknown>(
    `/api/lists/${encodeURIComponent(listId)}/items/${encodeURIComponent(itemId)}`,
    { method: "DELETE" },
  );
  return removeListItemResponseSchema.parse(response);
};

export const likeList = async (listId: string): Promise<{ success: true; likeCount: number }> => {
  const response = await apiRequest<unknown>(
    `/api/lists/${encodeURIComponent(listId)}/like`,
    { method: "POST" },
  );
  return listLikeResponseSchema.parse(response);
};

export const unlikeList = async (listId: string): Promise<{ success: true; likeCount: number }> => {
  const response = await apiRequest<unknown>(
    `/api/lists/${encodeURIComponent(listId)}/like`,
    { method: "DELETE" },
  );
  return listLikeResponseSchema.parse(response);
};

type ReorderListItemsBody = { items: Array<{ id: string; position: number }> };

export const reorderListItems = async (
  listId: string,
  items: Array<{ id: string; position: number }>,
): Promise<void> => {
  await apiRequest<unknown, ReorderListItemsBody>(
    `/api/lists/${encodeURIComponent(listId)}/reorder`,
    { method: "PATCH", body: { items } },
  );
};

export const updateListItemNote = async (
  listId: string,
  itemId: string,
  note: string | null,
): Promise<{ id: string; note: string | null }> => {
  const payload = updateListItemNoteInputSchema.parse({ note });
  const response = await apiRequest<unknown, typeof payload>(
    `/api/lists/${encodeURIComponent(listId)}/items/${encodeURIComponent(itemId)}`,
    { method: "PATCH", body: payload },
  );
  return updateListItemNoteResponseSchema.parse(response);
};

export const inviteListCollaborator = async (listId: string, username: string): Promise<void> => {
  await apiRequest<unknown, { username: string }>(
    `/api/lists/${encodeURIComponent(listId)}/collaborators`,
    { method: "POST", body: { username } },
  );
};

export const acceptListInvite = async (listId: string): Promise<void> => {
  await apiRequest<unknown>(`/api/lists/${encodeURIComponent(listId)}/collaborators/accept`, {
    method: "POST",
  });
};

// Removing someone else (owner), or yourself: declining an invite or leaving.
export const removeListCollaborator = async (listId: string, userId: string): Promise<void> => {
  await apiRequest<unknown>(
    `/api/lists/${encodeURIComponent(listId)}/collaborators/${encodeURIComponent(userId)}`,
    { method: "DELETE" },
  );
};
