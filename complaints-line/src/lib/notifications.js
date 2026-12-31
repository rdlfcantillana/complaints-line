export function countUnreadNotifications(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce(
    (count, item) => (item && item.read === false ? count + 1 : count),
    0,
  );
}

const changeListeners = new Set();

export function notifyNotificationsChanged() {
  changeListeners.forEach((listener) => {
    try {
      listener();
    } catch (error) {
      // Un listener que falla no debe afectar a los demás.
    }
  });
}

export function subscribeNotificationsChanged(listener) {
  if (typeof listener !== 'function') return () => {};
  changeListeners.add(listener);
  return () => {
    changeListeners.delete(listener);
  };
}
