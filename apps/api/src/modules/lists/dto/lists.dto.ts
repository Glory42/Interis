import { z } from "zod";
import {
  LIST_DESCRIPTION_MAX_LENGTH,
  LIST_NOTE_MAX_LENGTH,
  LIST_TITLE_MAX_LENGTH,
} from "@interis/contracts";

export const CreateListSchema = z.object({
  title: z.string().min(1).max(LIST_TITLE_MAX_LENGTH).trim(),
  description: z.string().max(LIST_DESCRIPTION_MAX_LENGTH).trim().optional(),
  isPublic: z.boolean().default(true),
  isRanked: z.boolean().default(false),
});

export const UpdateListSchema = z.object({
  title: z.string().min(1).max(LIST_TITLE_MAX_LENGTH).trim().optional(),
  description: z.string().max(LIST_DESCRIPTION_MAX_LENGTH).trim().nullable().optional(),
  isPublic: z.boolean().optional(),
  isRanked: z.boolean().optional(),
});

export const AddListItemSchema = z.object({
  tmdbId: z.number().int().positive(),
  itemType: z.enum(["movie", "serial"]),
  note: z
    .string()
    .max(LIST_NOTE_MAX_LENGTH)
    .trim()
    .transform((note) => note || null)
    .optional(),
});

export const ReorderListItemsSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().uuid(),
        position: z.number().int().positive(),
      }),
    )
    .min(1)
    .refine((items) => new Set(items.map((i) => i.id)).size === items.length, "Duplicate entry ids")
    .refine((items) => new Set(items.map((i) => i.position)).size === items.length, "Duplicate positions"),
});

export const UpdateListItemNoteSchema = z.object({
  // Blank clears the note.
  note: z
    .string()
    .max(LIST_NOTE_MAX_LENGTH)
    .trim()
    .nullable()
    .transform((note) => note || null),
});

export const InviteListCollaboratorSchema = z.object({
  username: z.string().trim().min(1).max(64),
});

export const GetUserListsQuerySchema = z.object({
  tmdbId: z.coerce.number().int().positive().optional(),
  itemType: z.enum(["movie", "serial"]).optional(),
});

export type CreateListDto = z.infer<typeof CreateListSchema>;
export type UpdateListDto = z.infer<typeof UpdateListSchema>;
