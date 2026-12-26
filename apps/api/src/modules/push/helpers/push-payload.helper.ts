import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type { PushNotificationType } from "../constants/push.constants";

export type PushPayload = { title: string; body: string; url: string; tag: string };

const ACTION_BY_TYPE: Record<
  Locale,
  Record<Exclude<PushNotificationType, "content_removed">, string>
> = {
  en: {
    follow: "started following you",
    like_review: "liked your review",
    like_post: "liked your post",
    like_activity: "liked your activity",
    comment_review: "commented on your review",
    comment_post: "commented on your post",
    list_invite: "invited you to edit a list",
    list_invite_accepted: "joined your list",
  },
  tr: {
    follow: "seni takip etmeye başladı",
    like_review: "incelemeni beğendi",
    like_post: "gönderini beğendi",
    like_activity: "etkinliğini beğendi",
    comment_review: "incelemene yorum yaptı",
    comment_post: "gönderine yorum yaptı",
    list_invite: "seni bir listeyi düzenlemeye davet etti",
    list_invite_accepted: "listene katıldı",
  },
};

const REMOVED_LABEL: Record<string, Record<Locale, string>> = {
  review: { en: "review", tr: "incelemeni" },
  post: { en: "post", tr: "gönderini" },
  comment: { en: "comment", tr: "yorumunu" },
  post_comment: { en: "comment", tr: "yorumunu" },
  list: { en: "list", tr: "listeni" },
};

const REMOVED_BODY = {
  en: (label: string) => `A moderator removed your ${label}`,
  tr: (label: string) => `Bir moderatör ${label} kaldırdı`,
} as const;

const removedLabel = (targetType: string | undefined, locale: Locale): string => {
  const label = targetType ? REMOVED_LABEL[targetType] : undefined;
  return label?.[locale] ?? (locale === "tr" ? "gönderini" : "post");
};

const parseTargetType = (metadata: string | undefined): string | undefined => {
  try {
    return (JSON.parse(metadata ?? "{}") as { targetType?: string }).targetType;
  } catch {
    return undefined;
  }
};

// Only public facts go in: usernames and what happened, never comment text or a removal reason.
export const buildPushPayload = (
  notification: { type: PushNotificationType; entityId: string; metadata?: string },
  names: { actorUsername: string | null; recipientUsername: string | null },
  locale: Locale = DEFAULT_LOCALE,
): PushPayload => {
  const tag = `${notification.type}:${notification.entityId}`;

  if (notification.type === "content_removed") {
    const label = removedLabel(parseTargetType(notification.metadata), locale);
    return { title: "Interis", body: REMOVED_BODY[locale](label), url: "/", tag };
  }

  const actor = names.actorUsername ? `@${names.actorUsername}` : locale === "tr" ? "Birisi" : "Someone";
  const body = `${actor} ${ACTION_BY_TYPE[locale][notification.type]}`;
  const isReviewNotice = notification.type === "like_review" || notification.type === "comment_review";

  let url = "/";
  // entityId is the list; its owner is the actor of an invite and the recipient of an acceptance.
  const listOwner = notification.type === "list_invite" ? names.actorUsername : names.recipientUsername;
  if (notification.type === "list_invite" || notification.type === "list_invite_accepted") {
    url = listOwner
      ? `/profile/${encodeURIComponent(listOwner)}/lists/${encodeURIComponent(notification.entityId)}`
      : "/";
  } else if (isReviewNotice && names.recipientUsername) {
    url = `/reviews/${encodeURIComponent(names.recipientUsername)}/${encodeURIComponent(notification.entityId)}`;
  } else if (!isReviewNotice && names.actorUsername) {
    url = `/profile/${encodeURIComponent(names.actorUsername)}`;
  }

  return { title: "Interis", body, url, tag };
};
