import { api } from './client.ts';
import { unwrapEnvelope } from '../lib/apiError.ts';
import type { NotificationItem, Paginated } from '../types';

export async function getNotifications({
  page = 1,
  limit = 20,
}: { page?: number; limit?: number } = {}): Promise<Paginated<NotificationItem>> {
  const response = await api.get('/notifications', { params: { page, limit } });
  const { data, meta } = unwrapEnvelope<NotificationItem[]>(response.data);
  return {
    items: Array.isArray(data) ? data : [],
    meta,
  };
}

export function extractUnreadCount(payload: unknown): number {
  const { data } = unwrapEnvelope<{ count?: unknown } | number | null>(payload);
  const raw =
    data && typeof data === 'object' ? data.count : (data as number | null);
  const count = Number(raw);
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.floor(count);
}

export async function getUnreadCount(): Promise<number> {
  const response = await api.get('/notifications/unread-count');
  return extractUnreadCount(response.data);
}

export function unwrapNotificationResponse(
  payload: unknown,
): NotificationItem | null {
  if (!payload || typeof payload !== 'object') return null;
  // El backend actual devuelve { success, message, data: notification }.
  // Se tolera también un doble envoltorio { data: { data: notification } }.
  const outer = payload as { data?: unknown };
  const inner =
    outer.data && typeof outer.data === 'object' && 'data' in outer.data
      ? (outer.data as { data?: unknown }).data
      : outer.data;
  if (!inner || typeof inner !== 'object') return null;
  return inner as NotificationItem;
}

export async function markNotificationRead(
  id: string,
): Promise<NotificationItem | null> {
  const response = await api.patch(
    `/notifications/${encodeURIComponent(id)}/read`,
  );
  return unwrapNotificationResponse(response.data);
}

export async function markAllNotificationsRead(): Promise<unknown> {
  const response = await api.patch('/notifications/read-all');
  const { data } = unwrapEnvelope<unknown>(response.data);
  return data;
}
