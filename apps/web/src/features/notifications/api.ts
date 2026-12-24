import { z } from "zod";
import { apiRequest } from "@/lib/api-client";
import {
  notificationItemSchema,
  notificationPageSchema,
  unreadCountSchema,
  type NotificationType,
} from "@/types/api";

// The API sends ISO strings; the bell formats from Date, so coerce at the edge.
const webNotificationItemSchema = notificationItemSchema.extend({
  actorDisplayUsername: z.string().nullish(),
  actorAvatarUrl: z.string().nullish(),
  actorImage: z.string().nullish(),
  createdAt: z.coerce.date(),
});

const webNotificationPageSchema = notificationPageSchema.extend({
  items: z.array(webNotificationItemSchema),
});

export type { NotificationType };
export type NotificationItem = z.infer<typeof webNotificationItemSchema>;
export type NotificationPage = z.infer<typeof webNotificationPageSchema>;

export const getNotifications = async (
  limit?: number,
  cursor?: string,
): Promise<NotificationPage> => {
  const params = new URLSearchParams();
  if (limit) params.set("limit", String(limit));
  if (cursor) params.set("cursor", cursor);
  const query = params.toString();

  const response = await apiRequest<unknown>(
    `/api/notifications${query ? `?${query}` : ""}`,
    { method: "GET" },
  );
  return webNotificationPageSchema.parse(response);
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  const response = await apiRequest<unknown>("/api/notifications/unread-count", {
    method: "GET",
  });
  return unreadCountSchema.parse(response).count;
};

export const markNotificationRead = async (id: string): Promise<void> => {
  await apiRequest(`/api/notifications/${id}/read`, { method: "POST" });
};

export const markAllNotificationsRead = async (): Promise<void> => {
  await apiRequest("/api/notifications/read-all", { method: "POST" });
};

export const deleteNotification = async (id: string): Promise<void> => {
  await apiRequest(`/api/notifications/${encodeURIComponent(id)}`, { method: "DELETE" });
};

export const clearNotifications = async (): Promise<void> => {
  await apiRequest("/api/notifications", { method: "DELETE" });
};
