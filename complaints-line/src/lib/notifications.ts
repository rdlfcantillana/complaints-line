import type { NotificationItem } from '../types';

export function countUnreadNotifications(items: unknown): number {
  if (!Array.isArray(items)) return 0;
  return (items as Array<Partial<NotificationItem> | null | undefined>).reduce(
    (count, item) => (item && item.read === false ? count + 1 : count),
    0,
  );
}

const changeListeners = new Set<() => void>();

export function notifyNotificationsChanged(): void {
  changeListeners.forEach((listener) => {
    try {
      listener();
    } catch (error) {
      // Un listener que falla no debe afectar a los demás.
    }
  });
}

export function subscribeNotificationsChanged(
  listener: unknown,
): () => void {
  if (typeof listener !== 'function') return () => {};
  const typedListener = listener as () => void;
  changeListeners.add(typedListener);
  return () => {
    changeListeners.delete(typedListener);
  };
}
