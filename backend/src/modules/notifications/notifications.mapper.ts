import type { NotificationDoc, NotificationType } from "../../db/models";

export interface NotificationDto {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  actionLabel?: string;
  actionUrl?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export function toNotificationDto(doc: NotificationDoc): NotificationDto {
  return {
    id: doc._id.toHexString(),
    type: doc.type,
    title: doc.title,
    body: doc.body,
    ...(doc.actionLabel ? { actionLabel: doc.actionLabel } : {}),
    ...(doc.actionUrl ? { actionUrl: doc.actionUrl } : {}),
    isRead: doc.isRead,
    ...(doc.readAt ? { readAt: doc.readAt.toISOString() } : {}),
    createdAt: doc.createdAt.toISOString(),
  };
}
