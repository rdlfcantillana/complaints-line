import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { getUnreadCount } from '../api/notifications';
import { subscribeRealtime } from '../api/realtime';
import { subscribeNotificationsChanged } from '../lib/notifications';

export interface UnreadNotificationsState {
  unreadCount: number;
  refreshUnread: () => Promise<void>;
}

export function useUnreadNotifications(): UnreadNotificationsState {
  const [unreadCount, setUnreadCount] = useState(0);
  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);

  const refreshUnread = useCallback(async (): Promise<void> => {
    const requestId = ++requestIdRef.current;
    try {
      const count = await getUnreadCount();
      if (!isMountedRef.current || requestId !== requestIdRef.current) {
        return;
      }
      setUnreadCount(typeof count === 'number' && count > 0 ? count : 0);
    } catch (error) {
      // El contador es informativo: si falla, se conserva el último valor.
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    refreshUnread();

    const unsubscribeRealtime = subscribeRealtime(
      'notification.created',
      refreshUnread,
    );
    const unsubscribeLocal = subscribeNotificationsChanged(refreshUnread);
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshUnread();
    });

    return () => {
      isMountedRef.current = false;
      requestIdRef.current += 1;
      unsubscribeRealtime();
      unsubscribeLocal();
      if (
        appStateSubscription &&
        typeof appStateSubscription.remove === 'function'
      ) {
        appStateSubscription.remove();
      }
    };
  }, [refreshUnread]);

  return { unreadCount, refreshUnread };
}

export default useUnreadNotifications;
