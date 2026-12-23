import { z } from "zod";

// Shared List limits so the wire contract, API DTOs and web inputs agree.
export const LIST_TITLE_MAX_LENGTH = 100;
export const LIST_DESCRIPTION_MAX_LENGTH = 500;
export const LIST_NOTE_MAX_LENGTH = 500;
export const MAX_LIST_ITEMS = 500;
export const MAX_LIST_COLLABORATORS = 10;

export const listCoverImageSchema = z
  .object({
    itemType: z.string(),
    posterPath: z.string().nullable(),
  })
  .passthrough();

export const listRoleSchema = z.enum(["owner", "collaborator", "invitee", "none"]);

export const listSummarySchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    isRanked: z.boolean(),
    isPublic: z.boolean(),
    derivedType: z.string().nullable(),
    itemCount: z.number().int().nonnegative(),
    createdAt: z.string(),
    updatedAt: z.string(),
    coverImages: z.array(listCoverImageSchema),
    containsItem: z.boolean().optional(),
    entryId: z.string().nullable().optional(),
    role: z.enum(["owner", "collaborator"]).optional().default("owner"),
    ownerUsername: z.string().optional(),
  })
  .passthrough();

export const listItemSchema = z
  .object({
    id: z.string(),
    position: z.number().int(),
    itemType: z.string(),
    note: z.string().nullable(),
    addedBy: z
      .object({ userId: z.string(), username: z.string() })
      .nullable()
      .optional()
      .default(null),
    tmdbId: z.number().int().nullable(),
    title: z.string().nullable(),
    posterPath: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
    ownerRating: z.number().nullable().optional().default(null),
    credit: z.string().nullable().optional().default(null),
  })
  .passthrough();

export const listCollaboratorSchema = z
  .object({
    userId: z.string(),
    username: z.string(),
    displayUsername: z.string().nullable(),
    avatarUrl: z.string().nullable(),
    status: z.enum(["invited", "accepted"]),
  })
  .passthrough();

export const listDetailSchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    isRanked: z.boolean(),
    isPublic: z.boolean(),
    derivedType: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
    itemCount: z.number().int().nonnegative(),
    items: z.array(listItemSchema),
    likeCount: z.number().int().nonnegative().optional().default(0),
    likedByViewer: z.boolean().optional().default(false),
    ownerUsername: z.string().nullable().optional().default(null),
    viewerRole: listRoleSchema.optional().default("none"),
    collaborators: z.array(listCollaboratorSchema).optional().default([]),
  })
  .passthrough();

export const listBaseSchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    isRanked: z.boolean(),
    isPublic: z.boolean(),
    derivedType: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .passthrough();

export const createListInputSchema = z.object({
  title: z.string().trim().min(1).max(LIST_TITLE_MAX_LENGTH),
  description: z.string().trim().max(LIST_DESCRIPTION_MAX_LENGTH).optional(),
  isPublic: z.boolean().optional(),
  isRanked: z.boolean().optional(),
});

export const updateListInputSchema = z.object({
  title: z.string().trim().min(1).max(LIST_TITLE_MAX_LENGTH).optional(),
  description: z.string().trim().max(LIST_DESCRIPTION_MAX_LENGTH).nullable().optional(),
  isPublic: z.boolean().optional(),
  isRanked: z.boolean().optional(),
});

export const addListItemInputSchema = z.object({
  tmdbId: z.number().int().positive(),
  itemType: z.enum(["movie", "serial"]),
  note: z.string().max(LIST_NOTE_MAX_LENGTH).trim().optional(),
});

export const addListItemResponseSchema = z.object({
  entry: z.object({ id: z.string() }).passthrough(),
  derivedType: z.string().nullable(),
});

export const removeListItemResponseSchema = z.object({
  success: z.literal(true),
  derivedType: z.string().nullable(),
});

export const listLikeResponseSchema = z.object({
  success: z.literal(true),
  likeCount: z.number().int().nonnegative(),
});

export const updateListItemNoteInputSchema = z.object({
  note: z.string().trim().max(LIST_NOTE_MAX_LENGTH).nullable(),
});

export const updateListItemNoteResponseSchema = z.object({
  id: z.string(),
  note: z.string().nullable(),
});

export const likedListSchema = listSummarySchema
  .pick({
    id: true,
    title: true,
    description: true,
    isRanked: true,
    isPublic: true,
    derivedType: true,
    createdAt: true,
    updatedAt: true,
    itemCount: true,
    coverImages: true,
  })
  .extend({
    likedAt: z.string(),
    ownerUsername: z.string(),
    ownerDisplayUsername: z.string().nullable().optional(),
  })
  .passthrough();

export type ListSummary = z.infer<typeof listSummarySchema>;
export type CreateListInput = z.infer<typeof createListInputSchema>;
export type UpdateListInput = z.infer<typeof updateListInputSchema>;
export type AddListItemInput = z.infer<typeof addListItemInputSchema>;
export type UpdateListItemNoteInput = z.infer<typeof updateListItemNoteInputSchema>;
export type ListDetail = z.infer<typeof listDetailSchema>;
export type ListItem = z.infer<typeof listItemSchema>;
export type ListBase = z.infer<typeof listBaseSchema>;
export type ListRole = z.infer<typeof listRoleSchema>;
export type ListCollaborator = z.infer<typeof listCollaboratorSchema>;
export type LikedList = z.infer<typeof likedListSchema>;
