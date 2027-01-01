export const AUTH_SOCKET_RETRY_INTERVAL_MS = 15000;

export function isAuthSocketError(message: unknown): boolean {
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
  message: unknown,
  lastAttemptAt: unknown = 0,
  now: unknown = Date.now(),
  intervalMs: number = AUTH_SOCKET_RETRY_INTERVAL_MS,
): boolean {
  if (!isAuthSocketError(message)) return false;
  if (typeof lastAttemptAt !== 'number' || lastAttemptAt <= 0) return true;
  if (typeof now !== 'number' || now < lastAttemptAt) return true;
  return now - lastAttemptAt >= intervalMs;
}
