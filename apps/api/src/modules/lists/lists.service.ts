import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type { ContentRemoval } from "../../commons/types/content-removal.types";
import type { CreateListDto, UpdateListDto } from "./dto/lists.dto";
import { ListsReadService } from "./services/lists-read.service";
import { ListsWriteService } from "./services/lists-write.service";
import { ListCollaboratorsService } from "./services/list-collaborators.service";

export class ListsService {
  static async getUserLists(
    userId: string,
    viewerUserId: string | null | undefined,
    checkTmdbId?: number,
    checkItemType?: string,
    limit?: number,
    offset?: number,
  ) {
    const publicOnly = viewerUserId !== userId;
    return ListsReadService.getUserLists(
      userId,
      publicOnly,
      checkTmdbId,
      checkItemType,
      limit,
      offset,
    );
  }

  static async getListDetail(
    listId: string,
    viewerUserId: string | null,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    return ListsReadService.getListDetail(listId, viewerUserId, locale);
  }

  static async createList(userId: string, data: CreateListDto) {
    return ListsWriteService.createList(userId, data);
  }

  static async updateList(listId: string, userId: string, data: UpdateListDto) {
    return ListsWriteService.updateList(listId, userId, data);
  }

  static async deleteList(listId: string, userId: string) {
    return ListsWriteService.deleteList(listId, userId);
  }

  static async addItem(
    listId: string,
    userId: string,
    tmdbId: number,
    itemType: "movie" | "serial",
    note?: string | null,
  ) {
    return ListsWriteService.addItem(listId, userId, tmdbId, itemType, note);
  }

  static async removeItem(listId: string, userId: string, entryId: string) {
    return ListsWriteService.removeItem(listId, userId, entryId);
  }

  static async updateItemNote(listId: string, userId: string, entryId: string, note: string | null) {
    return ListsWriteService.updateItemNote(listId, userId, entryId, note);
  }

  static async inviteCollaborator(listId: string, ownerId: string, username: string) {
    return ListCollaboratorsService.invite(listId, ownerId, username);
  }

  static async acceptInvite(listId: string, userId: string) {
    return ListCollaboratorsService.accept(listId, userId);
  }

  static async removeCollaborator(listId: string, actorId: string, targetUserId: string) {
    return ListCollaboratorsService.remove(listId, actorId, targetUserId);
  }

  static async reorderItems(
    listId: string,
    userId: string,
    items: Array<{ id: string; position: number }>,
  ) {
    return ListsWriteService.reorderItems(listId, userId, items);
  }

  static async likeList(listId: string, userId: string) {
    return ListsWriteService.likeList(listId, userId);
  }

  static async unlikeList(listId: string, userId: string) {
    return ListsWriteService.unlikeList(listId, userId);
  }

  static async listAllForAdmin(filters: { userId?: string }, limit: number, offset: number) {
    return ListsReadService.listAllForAdmin(filters, limit, offset);
  }

  static async remove(listId: string, removal: ContentRemoval) {
    return ListsWriteService.remove(listId, removal);
  }
}
