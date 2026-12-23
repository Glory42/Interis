import { z } from "zod";
import { cursorPageSchema } from "./pagination";
import { successResponseSchema } from "./shared";

export const notificationTypeSchema = z.enum([
  "follow",
  "like_review",
  "like_post",
  "like_activity",
  "comment_review",
  "comment_post",
  "content_removed",
  "list_invite",
  "list_invite_accepted",
]);

export const notificationItemSchema = z
  .object({
    id: z.string(),
    actorId: z.string(),
    actorUsername: z.string(),
    actorDisplayUsername: z.string().nullable(),
    actorAvatarUrl: z.string().nullable(),
    actorImage: z.string().nullable().optional(),
    type: notificationTypeSchema,
    entityId: z.string(),
    metadata: z.string().nullable(),
    isRead: z.boolean(),
    createdAt: z.string(),
  })
  .passthrough();

export const notificationPageSchema = cursorPageSchema(notificationItemSchema);
export const unreadCountSchema = z.object({ count: z.number().int().nonnegative() }).passthrough();
export const notificationReadResponseSchema = successResponseSchema;

export type NotificationType = z.infer<typeof notificationTypeSchema>;
export type NotificationItem = z.infer<typeof notificationItemSchema>;
export type NotificationPage = z.infer<typeof notificationPageSchema>;
