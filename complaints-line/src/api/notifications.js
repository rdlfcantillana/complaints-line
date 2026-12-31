import { api } from './client.js';
import { unwrapEnvelope } from '../lib/apiError.js';

export async function getNotifications({ page = 1, limit = 20 } = {}) {
  const response = await api.get('/notifications', { params: { page, limit } });
  const { data, meta } = unwrapEnvelope(response.data);
  return {
    items: Array.isArray(data) ? data : [],
    meta,
  };
}

export function extractUnreadCount(payload) {
  const { data } = unwrapEnvelope(payload);
  const raw = data && typeof data === 'object' ? data.count : data;
  const count = Number(raw);
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.floor(count);
}

export async function getUnreadCount() {
  const response = await api.get('/notifications/unread-count');
  return extractUnreadCount(response.data);
}

export function unwrapNotificationResponse(payload) {
  if (!payload || typeof payload !== 'object') return null;
  // El backend actual devuelve { success, message, data: notification }.
  // Se tolera también un doble envoltorio { data: { data: notification } }.
  const candidate =
    payload.data && typeof payload.data === 'object' && 'data' in payload.data
      ? payload.data.data
      : payload.data;
  if (!candidate || typeof candidate !== 'object') return null;
  return candidate;
}

export async function markNotificationRead(id) {
  const response = await api.patch(`/notifications/${encodeURIComponent(id)}/read`);
  return unwrapNotificationResponse(response.data);
}

export async function markAllNotificationsRead() {
  const response = await api.patch('/notifications/read-all');
  const { data } = unwrapEnvelope(response.data);
  return data;
}
