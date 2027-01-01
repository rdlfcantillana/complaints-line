import { io, type Socket } from 'socket.io-client';
import { API_BASE_URL } from './client.ts';
import { isAuthSocketError, shouldRefreshSocket } from '../lib/realtimeAuth.ts';

type RealtimeHandler = (...args: unknown[]) => void;

export function deriveRealtimeUrl(baseUrl: unknown): string {
  const raw = typeof baseUrl === 'string' ? baseUrl : '';
  const withoutTrailingSlash = raw.replace(/\/+$/, '');
  const withoutApiSuffix = withoutTrailingSlash.replace(/\/api\/v1$/, '');
  return withoutApiSuffix;
}

let socket: Socket | null = null;
let currentToken: string | null = null;
let authErrorHandler: ((message: string) => unknown) | null = null;
let lastAuthRefreshAttempt = 0;
let lastAuthError: string | null = null;
const handlersByEvent = new Map<string, Set<RealtimeHandler>>();
const listenerByEvent = new Map<string, (...args: unknown[]) => void>();

export function setRealtimeAuthErrorHandler(
  handler: unknown,
): void {
  authErrorHandler =
    typeof handler === 'function'
      ? (handler as (message: string) => unknown)
      : null;
}

export function getRealtimeAuthError(): string | null {
  return lastAuthError;
}

function ensureListener(event: string): void {
  if (listenerByEvent.has(event)) return;
  const listener = (...args: unknown[]): void => {
    const handlers = handlersByEvent.get(event);
    if (!handlers) return;
    handlers.forEach((handler) => {
      try {
        handler(...args);
      } catch (error) {
        // Un handler que falla no debe afectar a los demás suscriptores.
      }
    });
  };
  listenerByEvent.set(event, listener);
  if (socket) socket.on(event, listener);
}

export function connectRealtime(token: string | null | undefined): Socket | null {
  if (!token) {
    disconnectRealtime();
    return null;
  }

  if (socket && currentToken === token) return socket;

  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }

  currentToken = token;
  socket = io(deriveRealtimeUrl(API_BASE_URL), {
    path: '/socket.io',
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
  });

  listenerByEvent.forEach((listener, event) => {
    socket?.on(event, listener);
  });

  socket.on('connect', () => {
    lastAuthError = null;
  });

  socket.on('connect_error', (error: Error) => {
    const message =
      error && typeof error.message === 'string' ? error.message : '';
    if (!isAuthSocketError(message)) return;

    lastAuthError = message;
    const now = Date.now();
    const handler = authErrorHandler;
    if (!handler) return;
    if (!shouldRefreshSocket(message, lastAuthRefreshAttempt, now)) return;

    lastAuthRefreshAttempt = now;
    try {
      const result = handler(message);
      if (
        result &&
        typeof (result as Promise<unknown>).catch === 'function'
      ) {
        (result as Promise<unknown>).catch(() => {});
      }
    } catch (handlerError) {
      // Un error del handler no debe romper el socket.
    }
  });

  return socket;
}

export function disconnectRealtime(): void {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
  }
  socket = null;
  currentToken = null;
  lastAuthError = null;
  lastAuthRefreshAttempt = 0;
}

export function subscribeRealtime(
  event: unknown,
  handler: unknown,
): () => void {
  if (typeof event !== 'string' || typeof handler !== 'function') {
    return () => {};
  }
  const typedHandler = handler as RealtimeHandler;

  if (!handlersByEvent.has(event)) {
    handlersByEvent.set(event, new Set());
  }
  handlersByEvent.get(event)?.add(typedHandler);
  ensureListener(event);

  return () => {
    const handlers = handlersByEvent.get(event);
    if (!handlers) return;
    handlers.delete(typedHandler);
    if (handlers.size === 0) {
      handlersByEvent.delete(event);
      const listener = listenerByEvent.get(event);
      if (listener && socket) socket.off(event, listener);
      listenerByEvent.delete(event);
    }
  };
}
