import { apiRequest } from "$lib/api/client";
import type { NotificationPrefsState } from "$lib/profile/preferences";
import { MONTHS_SHORT_PT } from "$lib/utils/dates";

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  actionLabel?: string;
  actionUrl?: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface NotificationListResponse {
  items: AppNotification[];
  unreadCount: number;
}

export async function fetchNotifications(limit = 30): Promise<NotificationListResponse> {
  const response = await apiRequest<NotificationListResponse>(`/notifications?limit=${limit}`);
  return response.data;
}

export async function markNotificationReadApi(id: string): Promise<AppNotification> {
  const response = await apiRequest<AppNotification>(`/notifications/${id}/read`, {
    method: "PATCH",
  });
  return response.data;
}

export async function markAllNotificationsReadApi(): Promise<{ updatedCount: number }> {
  const response = await apiRequest<{ updatedCount: number }>("/notifications/read-all", {
    method: "POST",
  });
  return response.data;
}

export async function fetchNotificationPrefsApi(): Promise<NotificationPrefsState> {
  const response = await apiRequest<NotificationPrefsState>("/me/notification-preferences");
  return response.data;
}

export async function saveNotificationPrefsApi(
  prefs: NotificationPrefsState
): Promise<NotificationPrefsState> {
  const response = await apiRequest<NotificationPrefsState>("/me/notification-preferences", {
    method: "PUT",
    body: JSON.stringify(prefs),
  });
  return response.data;
}

/** Formata a data/hora de uma notificação em texto curto ("Agora", "Há 5 min", "Hoje · 09:00", "3 nov."). */
export function formatNotificationTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const diffMin = Math.floor((now.getTime() - date.getTime()) / 60_000);
  if (diffMin < 1) return "Agora";
  if (diffMin < 60) return `Há ${diffMin} min`;

  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (isSameDay) return `Hoje · ${hh}:${mm}`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();
  if (isYesterday) return `Ontem · ${hh}:${mm}`;

  const month = MONTHS_SHORT_PT[date.getMonth()] ?? "";
  return `${date.getDate()} ${month}`;
}
