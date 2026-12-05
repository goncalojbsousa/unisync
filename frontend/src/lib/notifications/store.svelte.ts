import { io, type Socket } from "socket.io-client";
import { browser } from "$app/environment";
import { API_URL } from "$lib/config";
import {
  type AppNotification,
  fetchNotifications,
  markAllNotificationsReadApi,
  markNotificationReadApi,
} from "$lib/notifications/service";

let items = $state<AppNotification[]>([]);
let unreadCount = $state(0);
let hasLoaded = false;
let socket: Socket | null = null;
let subscriberCount = 0;

function handleIncomingNotification(incoming: AppNotification) {
  if (items.some((item) => item.id === incoming.id)) return;
  items = [incoming, ...items].slice(0, 30);
  if (!incoming.isRead) {
    unreadCount += 1;
  }
}

export const notificationsStore = {
  get items(): AppNotification[] {
    return items;
  },
  get unreadCount(): number {
    return unreadCount;
  },

  async load(force = false): Promise<void> {
    if (!browser) return;
    if (hasLoaded && !force) return;
    hasLoaded = true;

    try {
      const data = await fetchNotifications();
      items = data.items;
      unreadCount = data.unreadCount;
    } catch (err) {
      hasLoaded = false;
      console.error("[notifications] Erro ao carregar notificações:", err);
    }
  },

  /** Inicia a ligação Socket.IO partilhada e devolve função de limpeza. */
  connect(): () => void {
    if (!browser) return () => {};

    subscriberCount += 1;
    void this.load();

    if (!socket) {
      socket = io(API_URL, { path: "/socket.io/", withCredentials: true });
      socket.on("notification:new", handleIncomingNotification);
    }

    return () => {
      subscriberCount = Math.max(0, subscriberCount - 1);
      if (subscriberCount === 0 && socket) {
        socket.disconnect();
        socket = null;
      }
    };
  },

  async markRead(id: string): Promise<void> {
    const target = items.find((item) => item.id === id);
    if (!target || target.isRead) return;

    items = items.map((item) => (item.id === id ? { ...item, isRead: true } : item));
    unreadCount = Math.max(0, unreadCount - 1);

    try {
      await markNotificationReadApi(id);
    } catch (err) {
      console.error("[notifications] Erro ao marcar notificação como lida:", err);
      void this.load(true);
    }
  },

  async markAllRead(): Promise<void> {
    if (unreadCount === 0) return;

    items = items.map((item) => ({ ...item, isRead: true }));
    unreadCount = 0;

    try {
      await markAllNotificationsReadApi();
    } catch (err) {
      console.error("[notifications] Erro ao marcar todas como lidas:", err);
      void this.load(true);
    }
  },

  reset(): void {
    items = [];
    unreadCount = 0;
    hasLoaded = false;
  },
};
