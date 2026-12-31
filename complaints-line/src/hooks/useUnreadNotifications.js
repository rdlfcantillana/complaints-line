import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { getNotifications } from '../api/notifications';
import { subscribeRealtime } from '../api/realtime';
import {
  countUnreadNotifications,
  subscribeNotificationsChanged,
} from '../lib/notifications';

const UNREAD_PAGE_LIMIT = 50;

export function useUnreadNotifications() {
  const [unreadCount, setUnreadCount] = useState(0);
  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);

  const refreshUnread = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      const result = await getNotifications({
        page: 1,
        limit: UNREAD_PAGE_LIMIT,
      });
      if (!isMountedRef.current || requestId !== requestIdRef.current) {
        return;
      }
      setUnreadCount(countUnreadNotifications(result && result.items));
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
