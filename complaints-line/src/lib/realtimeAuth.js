export const AUTH_SOCKET_RETRY_INTERVAL_MS = 15000;

export function isAuthSocketError(message) {
  if (typeof message !== 'string') return false;
  const normalized = message.trim().toLowerCase();
  if (!normalized) return false;
  return (
    normalized.includes('unauthorized') ||
    normalized.includes('no autorizado') ||
    normalized.includes('token')
  );
}

export function shouldRefreshSocket(
  message,
  lastAttemptAt = 0,
  now = Date.now(),
  intervalMs = AUTH_SOCKET_RETRY_INTERVAL_MS,
) {
  if (!isAuthSocketError(message)) return false;
  if (typeof lastAttemptAt !== 'number' || lastAttemptAt <= 0) return true;
  if (typeof now !== 'number' || now < lastAttemptAt) return true;
  return now - lastAttemptAt >= intervalMs;
}
