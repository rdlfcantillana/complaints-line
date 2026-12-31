import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications';
import { subscribeRealtime } from '../api/realtime';
import Button from '../components/Button';
import ErrorText from '../components/ErrorText';
import Screen from '../components/Screen';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/ScreenState';
import { formatDate } from '../lib/format';
import {
  countUnreadNotifications,
  notifyNotificationsChanged,
} from '../lib/notifications';
import theme, {
  colors,
  fontSize,
  fontWeight,
  radius,
  spacing,
  touchTarget,
} from '../theme';

const NOTIFICATIONS_PAGE_LIMIT = 50;

const NotificationsScreen = () => {
  const isFocused = useIsFocused();
  const markingIdsRef = useRef(new Set());
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const loadNotifications = async ({ refresh = false, silent = false } = {}) => {
    if (refresh) {
      setIsRefreshing(true);
    } else if (!silent) {
      setIsLoading(true);
    }
    if (!silent) setError('');

    try {
      const result = await getNotifications({
        page: 1,
        limit: NOTIFICATIONS_PAGE_LIMIT,
      });
      setItems(Array.isArray(result && result.items) ? result.items : []);
      if (silent) setError('');
    } catch (loadError) {
      if (!silent) {
        setError(
          loadError && loadError.message
            ? loadError.message
            : 'No pudimos cargar las notificaciones.',
        );
      }
    } finally {
      if (refresh) {
        setIsRefreshing(false);
      } else if (!silent) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadNotifications();
    }
  }, [isFocused]);

  useEffect(() => {
    if (!isFocused) return undefined;
    const reload = () => loadNotifications({ silent: true });
    const unsubscribe = subscribeRealtime('notification.created', reload);
    return unsubscribe;
  }, [isFocused]);

  const handleRefresh = () => {
    loadNotifications({ refresh: true });
  };

  const handleMarkRead = async (item) => {
    if (!item || item.read) return;
    if (markingIdsRef.current.has(item.id)) return;
    markingIdsRef.current.add(item.id);
    setActionError('');
    try {
      await markNotificationRead(item.id);
      setItems((previous) =>
        previous.map((notification) =>
          notification.id === item.id
            ? { ...notification, read: true }
            : notification,
        ),
      );
      notifyNotificationsChanged();
    } catch (markError) {
      setActionError(
        markError && markError.message
          ? markError.message
          : 'No pudimos marcar la notificación como leída.',
      );
    } finally {
      markingIdsRef.current.delete(item.id);
    }
  };

  const handleMarkAllRead = async () => {
    if (isMarkingAll) return;
    setIsMarkingAll(true);
    setActionError('');
    try {
      await markAllNotificationsRead();
      setItems((previous) =>
        previous.map((notification) => ({ ...notification, read: true })),
      );
      notifyNotificationsChanged();
    } catch (markError) {
      setActionError(
        markError && markError.message
          ? markError.message
          : 'No pudimos marcar las notificaciones como leídas.',
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  const unreadCount = countUnreadNotifications(items);

  const renderNotification = ({ item }) => {
    const message =
      item && typeof item.message === 'string' ? item.message : '';
    const createdAt = formatDate(item ? item.createdAt : null);
    const isUnread = item && item.read === false;

    return (
      <TouchableOpacity
        style={[styles.card, isUnread && styles.cardUnread]}
        onPress={() => handleMarkRead(item)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={
          isUnread
            ? `Notificación sin leer: ${message}`
            : `Notificación leída: ${message}`
        }
        accessibilityHint={
          isUnread ? 'Toca para marcarla como leída' : undefined
        }
        accessibilityState={{ disabled: !isUnread }}
      >
        <View style={styles.cardHeader}>
          <View
            style={[styles.dot, isUnread && styles.dotUnread]}
            accessibilityElementsHidden
            importantForAccessibility="no"
          />
          {createdAt ? <Text style={styles.cardDate}>{createdAt}</Text> : null}
        </View>
        <Text style={[styles.cardMessage, isUnread && styles.cardMessageUnread]}>
          {message}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderContent = () => {
    if (isLoading && items.length === 0) {
      return <LoadingState />;
    }

    if (error) {
      return (
        <ErrorState
          message={error || 'No pudimos cargar las notificaciones.'}
          onRetry={() => loadNotifications()}
        />
      );
    }

    return (
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderNotification}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            title="No tienes notificaciones"
            message="Aquí verás los avisos sobre tus quejas."
          />
        }
      />
    );
  };

  return (
    <Screen>
      <View style={styles.container}>
        <Text style={styles.title}>Avisos</Text>
        {unreadCount > 0 ? (
          <View style={styles.actions}>
            <Button
              title="Marcar todas como leídas"
              accessibilityLabel="Marcar todas como leídas"
              variant="secondary"
              loading={isMarkingAll}
              onPress={handleMarkAllRead}
            />
          </View>
        ) : null}
        {actionError ? (
          <ErrorText message={actionError} style={styles.actionError} />
        ) : null}
        <View style={styles.content}>{renderContent()}</View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  actions: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  actionError: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  content: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: touchTarget,
  },
  cardUnread: {
    borderColor: colors.primary,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: 'transparent',
  },
  dotUnread: {
    backgroundColor: colors.primary,
  },
  cardDate: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  cardMessage: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  cardMessageUnread: {
    fontWeight: fontWeight.bold,
  },
});

export default NotificationsScreen;
