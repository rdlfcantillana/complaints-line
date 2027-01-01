import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import Icon from 'react-native-vector-icons/Ionicons';
import { getMyResponses } from '../api/complaints';
import { subscribeRealtime } from '../api/realtime';
import Screen from '../components/Screen';
import StatusBadge from '../components/StatusBadge';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/ScreenState';
import { formatDate, fullName } from '../lib/format';
import { getErrorMessage } from '../lib/errors';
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
import type { MyResponseItem } from '../types';

const MAX_RESPONSE_LENGTH = 120;
const keyExtractor = (item: MyResponseItem) => item.id;

const ResponsesScreen = () => {
  const isFocused = useIsFocused();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [items, setItems] = useState<MyResponseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadResponses = useCallback(
    async ({ refresh = false, silent = false }: { refresh?: boolean; silent?: boolean } = {}) => {
      if (refresh) {
        setIsRefreshing(true);
      } else if (!silent) {
        setIsLoading(true);
      }
      if (!silent) setError('');

      try {
        const result = await getMyResponses();
        setItems(Array.isArray(result && result.items) ? result.items : []);
        if (silent) setError('');
      } catch (loadError) {
        if (!silent) {
          setError(
            getErrorMessage(loadError, 'No pudimos cargar las respuestas.'),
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
      loadResponses();
    }
  }, [isFocused, loadResponses]);

  useEffect(() => {
    if (!isFocused) return undefined;
    const reload = () => loadResponses({ silent: true });
    const unsubscribeResponse = subscribeRealtime(
      'complaint.response.created',
      reload,
    );
    const unsubscribeUpdated = subscribeRealtime('complaint.updated', reload);
    return () => {
      unsubscribeResponse();
      unsubscribeUpdated();
    };
  }, [isFocused, loadResponses]);

  const handleRefresh = useCallback(() => {
    loadResponses({ refresh: true });
  }, [loadResponses]);

  const renderResponse = useCallback(
    ({ item }: ListRenderItemInfo<MyResponseItem>) => <ResponseCard item={item} />,
    [],
  );

  const countLabel =
    items.length === 1 ? '1 respuesta recibida' : `${items.length} respuestas recibidas`;

  const renderContent = () => {
    if (isLoading && items.length === 0) {
      return <LoadingState message="Cargando respuestas…" />;
    }

    if (error) {
      return (
        <ErrorState
          message={error || 'No pudimos cargar las respuestas.'}
          onRetry={() => loadResponses()}
        />
      );
    }

    return (
      <FlatList
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderResponse}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        windowSize={7}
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
            icon="chatbubble-ellipses-outline"
            title="Aún no hay respuestas a tus quejas"
            message="Cuando un agente responda, la verás aquí."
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
            Respuestas
          </Text>
          {!isLoading && !error && items.length > 0 ? (
            <Text style={styles.subtitle}>{countLabel}</Text>
          ) : null}
        </View>
        <View style={styles.content}>{renderContent()}</View>
      </View>
    </Screen>
  );
};

interface ResponseCardProps {
  item: MyResponseItem;
}

const ResponseCard = React.memo(function ResponseCard({ item }: ResponseCardProps) {
  const { colors, elevations } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [showFullResponse, setShowFullResponse] = useState(false);
  const responseText = typeof item?.response === 'string' ? item.response : '';
  const isLongResponse = responseText.length > MAX_RESPONSE_LENGTH;
  const visibleResponse =
    showFullResponse || !isLongResponse
      ? responseText
      : `${responseText.slice(0, MAX_RESPONSE_LENGTH)}…`;
  const typeName = item.complaint?.type?.name ?? 'Sin tipo';
  const description = item.complaint?.description ?? 'Queja no disponible';
  const agentName = item.createdBy ? fullName(item.createdBy) : 'Sin asignar';
  const createdAt = formatDate(item.createdAt);

  return (
    <View style={[styles.card, elevations.card]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardType}>{typeName}</Text>
        <StatusBadge status={item.complaint?.status} />
      </View>

      <View style={styles.responseBlock}>
        <Text style={styles.cardResponse}>
          {visibleResponse || 'Sin respuesta'}
        </Text>
      </View>
      {isLongResponse ? (
        <Pressable
          style={styles.toggleButton}
          onPress={() => setShowFullResponse((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={showFullResponse ? 'Ver menos' : 'Ver más'}
        >
          <Text style={styles.toggleText}>
            {showFullResponse ? 'Ver menos' : 'Ver más'}
          </Text>
          <Icon
            name={showFullResponse ? 'chevron-up' : 'chevron-down'}
            size={15}
            color={colors.primary}
            style={styles.toggleIcon}
          />
        </Pressable>
      ) : null}

      <Text style={styles.cardDescription}>{description}</Text>

      <View style={styles.metaGroup}>
        <View style={styles.metaRow}>
          <Icon name="person-circle-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.cardMeta}>{`Agente: ${agentName}`}</Text>
        </View>
        {createdAt ? (
          <View style={styles.metaRow}>
            <Icon name="calendar-outline" size={15} color={colors.textSecondary} />
            <Text style={styles.cardMeta}>{createdAt}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
});

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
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
      marginTop: spacing.xs - 2,
    },
    content: {
      flex: 1,
    },
    listContent: {
      flexGrow: 1,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.xs,
      paddingBottom: spacing.huge,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.md,
    },
    cardType: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: fontSize.lg,
      lineHeight: lineHeight.lg,
      fontWeight: fontWeight.bold,
      letterSpacing: letterSpacing.title,
      marginRight: spacing.sm,
    },
    responseBlock: {
      backgroundColor: colors.primarySoft,
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      marginBottom: spacing.xs,
    },
    cardResponse: {
      color: colors.textPrimary,
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
      fontWeight: fontWeight.medium,
    },
    toggleButton: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      minHeight: 44,
    },
    toggleText: {
      color: colors.primary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      fontWeight: fontWeight.medium,
      textDecorationLine: 'underline',
    },
    toggleIcon: {
      marginLeft: spacing.xs,
    },
    cardDescription: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginTop: spacing.xs,
    },
    metaGroup: {
      marginTop: spacing.md,
      paddingTop: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      gap: spacing.xs,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    cardMeta: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginLeft: spacing.xs + 2,
      flexShrink: 1,
      fontVariant: ['tabular-nums'],
    },
  });

export default ResponsesScreen;
