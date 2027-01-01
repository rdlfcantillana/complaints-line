import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications';
import { subscribeRealtime } from '../api/realtime';
import Button from '../components/Button';
import InlineMessage from '../components/InlineMessage';
import Screen from '../components/Screen';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/ScreenState';
import { formatDate } from '../lib/format';
import { getErrorMessage } from '../lib/errors';
import {
  countUnreadNotifications,
  notifyNotificationsChanged,
} from '../lib/notifications';
import { useTheme } from '../context/ThemeContext';
import {
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  radius,
  spacing,
  touchTarget,
  type Palette,
} from '../theme';
import type { NotificationItem } from '../types';

const NOTIFICATIONS_PAGE_LIMIT = 50;
const keyExtractor = (item: NotificationItem) => item.id;

const NotificationsScreen = () => {
  const isFocused = useIsFocused();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const markingIdsRef = useRef(new Set<string>());
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const loadNotifications = useCallback(
    async ({ refresh = false, silent = false }: { refresh?: boolean; silent?: boolean } = {}) => {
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
            getErrorMessage(
              loadError,
              'No pudimos cargar las notificaciones.',
            ),
          );
        }
      } finally {
        if (refresh) {
          setIsRefreshing(false);
        } else if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (isFocused) {
      loadNotifications();
    }
  }, [isFocused, loadNotifications]);

  useEffect(() => {
    if (!isFocused) return undefined;
    const reload = () => loadNotifications({ silent: true });
    const unsubscribe = subscribeRealtime('notification.created', reload);
    return unsubscribe;
  }, [isFocused, loadNotifications]);

  const handleRefresh = useCallback(() => {
    loadNotifications({ refresh: true });
  }, [loadNotifications]);

  const handleMarkRead = useCallback(async (item: NotificationItem) => {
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
        getErrorMessage(
          markError,
          'No pudimos marcar la notificación como leída.',
        ),
      );
    } finally {
      markingIdsRef.current.delete(item.id);
    }
  }, []);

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
        getErrorMessage(
          markError,
          'No pudimos marcar las notificaciones como leídas.',
        ),
      );
    } finally {
      setIsMarkingAll(false);
    }
  };

  const unreadCount = countUnreadNotifications(items);

  const renderNotification = useCallback(
    ({ item }: ListRenderItemInfo<NotificationItem>) => (
      <NotificationRow item={item} onMarkRead={handleMarkRead} styles={styles} />
    ),
    [handleMarkRead, styles],
  );

  const renderContent = () => {
    if (isLoading && items.length === 0) {
      return <LoadingState message="Cargando avisos…" />;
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
        keyExtractor={keyExtractor}
        renderItem={renderNotification}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        windowSize={9}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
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
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            Avisos
          </Text>
          {!isLoading && !error && items.length > 0 ? (
            <Text style={styles.subtitle}>
              {unreadCount > 0
                ? `${unreadCount} sin leer`
                : 'Estás al día'}
            </Text>
          ) : null}
        </View>
        {unreadCount > 0 ? (
          <View style={styles.actions}>
            <Button
              title="Marcar todas como leídas"
              accessibilityLabel="Marcar todas como leídas"
              variant="secondary"
              icon="checkmark-done-outline"
              loading={isMarkingAll}
              onPress={handleMarkAllRead}
              disabled={isMarkingAll}
            />
          </View>
        ) : null}
        {actionError ? (
          <InlineMessage
            tone="error"
            message={actionError}
            style={styles.actionError}
          />
        ) : null}
        <View style={styles.content}>{renderContent()}</View>
      </View>
    </Screen>
  );
};

type NotificationStyles = ReturnType<typeof createStyles>;

interface NotificationRowProps {
  item: NotificationItem;
  onMarkRead: (item: NotificationItem) => void | Promise<void>;
  styles: NotificationStyles;
}

const NotificationRow = React.memo(function NotificationRow({
  item,
  onMarkRead,
  styles,
}: NotificationRowProps) {
  const { elevations } = useTheme();
  const message = item && typeof item.message === 'string' ? item.message : '';
  const createdAt = formatDate(item ? item.createdAt : null);
  const isUnread = Boolean(item && item.read === false);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        elevations.card,
        isUnread && styles.cardUnread,
        pressed && isUnread && styles.cardPressed,
      ]}
      onPress={() => onMarkRead(item)}
      accessibilityRole="button"
      accessibilityLabel={
        isUnread
          ? `Notificación sin leer: ${message}`
          : `Notificación leída: ${message}`
      }
      accessibilityHint={isUnread ? 'Toca para marcarla como leída' : undefined}
      accessibilityState={{ disabled: !isUnread }}
    >
      <View style={styles.cardHeader}>
        {isUnread ? (
          <View style={styles.unreadPill}>
            <View style={styles.unreadDot} />
            <Text style={styles.unreadText}>Sin leer</Text>
          </View>
        ) : null}
        {createdAt ? <Text style={styles.cardDate}>{createdAt}</Text> : null}
      </View>
      <Text style={[styles.cardMessage, isUnread && styles.cardMessageUnread]}>
        {message}
      </Text>
    </Pressable>
  );
});

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.lg,
      paddingBottom: spacing.md,
    },
    title: {
      color: colors.textPrimary,
      fontSize: fontSize.xxl,
      lineHeight: lineHeight.xxl,
      fontWeight: fontWeight.heavy,
      letterSpacing: letterSpacing.title,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginLeft: spacing.sm,
    },
    actions: {
      paddingHorizontal: spacing.xl,
      marginBottom: spacing.md,
    },
    actionError: {
      marginHorizontal: spacing.xl,
      marginBottom: spacing.md,
    },
    content: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
      paddingHorizontal: spacing.xl,
      paddingBottom: spacing.huge,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
      minHeight: touchTarget,
    },
    cardUnread: {
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    cardPressed: {
      backgroundColor: colors.primarySoft,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.sm,
    },
    unreadPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.accent,
      borderRadius: radius.pill,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
    unreadDot: {
      width: 6,
      height: 6,
      borderRadius: radius.pill,
      backgroundColor: colors.onAccent,
      marginRight: spacing.xs,
    },
    unreadText: {
      color: colors.onAccent,
      fontSize: fontSize.xs,
      fontWeight: fontWeight.bold,
      letterSpacing: letterSpacing.label,
    },
    cardDate: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginLeft: 'auto',
      fontVariant: ['tabular-nums'],
    },
    cardMessage: {
      color: colors.textPrimary,
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
    },
    cardMessageUnread: {
      fontWeight: fontWeight.bold,
    },
  });

export default NotificationsScreen;
