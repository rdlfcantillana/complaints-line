import { io } from 'socket.io-client';
import { API_BASE_URL } from './client';
import { isAuthSocketError, shouldRefreshSocket } from '../lib/realtimeAuth';

export function deriveRealtimeUrl(baseUrl) {
  const raw = typeof baseUrl === 'string' ? baseUrl : '';
  const withoutTrailingSlash = raw.replace(/\/+$/, '');
  const withoutApiSuffix = withoutTrailingSlash.replace(/\/api\/v1$/, '');
  return withoutApiSuffix;
}

let socket = null;
let currentToken = null;
let authErrorHandler = null;
let lastAuthRefreshAttempt = 0;
let lastAuthError = null;
const handlersByEvent = new Map();
const listenerByEvent = new Map();

export function setRealtimeAuthErrorHandler(handler) {
  authErrorHandler = typeof handler === 'function' ? handler : null;
}

export function getRealtimeAuthError() {
  return lastAuthError;
}

function ensureListener(event) {
  if (listenerByEvent.has(event)) return;
  const listener = (...args) => {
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

export function connectRealtime(token) {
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
    socket.on(event, listener);
  });

  socket.on('connect', () => {
    lastAuthError = null;
  });

  socket.on('connect_error', (error) => {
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
      if (result && typeof result.catch === 'function') {
        result.catch(() => {});
      }
    } catch (handlerError) {
      // Un error del handler no debe romper el socket.
    }
  });

  return socket;
}

export function disconnectRealtime() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
  }
  socket = null;
  currentToken = null;
  lastAuthError = null;
  lastAuthRefreshAttempt = 0;
}

export function subscribeRealtime(event, handler) {
  if (typeof event !== 'string' || typeof handler !== 'function') {
    return () => {};
  }

  if (!handlersByEvent.has(event)) {
    handlersByEvent.set(event, new Set());
  }
  handlersByEvent.get(event).add(handler);
  ensureListener(event);

  return () => {
    const handlers = handlersByEvent.get(event);
    if (!handlers) return;
    handlers.delete(handler);
    if (handlers.size === 0) {
      handlersByEvent.delete(event);
      const listener = listenerByEvent.get(event);
      if (listener && socket) socket.off(event, listener);
      listenerByEvent.delete(event);
    }
  };
}
