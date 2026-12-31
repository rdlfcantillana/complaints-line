import React, { useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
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
import theme, {
  colors,
  fontSize,
  fontWeight,
  radius,
  spacing,
  touchTarget,
} from '../theme';

const MAX_RESPONSE_LENGTH = 120;

const ResponsesScreen = () => {
  const isFocused = useIsFocused();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadResponses = async ({ refresh = false, silent = false } = {}) => {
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
          loadError && loadError.message
            ? loadError.message
            : 'No pudimos cargar las respuestas.',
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
      loadResponses();
    }
  }, [isFocused]);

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
  }, [isFocused]);

  const handleRefresh = () => {
    loadResponses({ refresh: true });
  };

  const renderResponse = ({ item }) => <ResponseCard item={item} />;

  const renderContent = () => {
    if (isLoading && items.length === 0) {
      return <LoadingState />;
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
        keyExtractor={(item) => item.id}
        renderItem={renderResponse}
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
        <Text style={styles.title}>Respuestas</Text>
        <View style={styles.content}>{renderContent()}</View>
      </View>
    </Screen>
  );
};

const ResponseCard = ({ item }) => {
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
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardType}>{typeName}</Text>
        <StatusBadge status={item.complaint?.status} />
      </View>
      <Text style={styles.cardResponse}>
        {visibleResponse || 'Sin respuesta'}
      </Text>
      {isLongResponse ? (
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setShowFullResponse((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={showFullResponse ? 'Ver menos' : 'Ver más'}
        >
          <Text style={styles.toggleText}>
            {showFullResponse ? 'Ver menos' : 'Ver más'}
          </Text>
        </TouchableOpacity>
      ) : null}
      <Text style={styles.cardMeta}>{description}</Text>
      <Text style={styles.cardMeta}>Agente: {agentName}</Text>
      {createdAt ? <Text style={styles.cardMeta}>{createdAt}</Text> : null}
    </View>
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
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  cardType: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    flex: 1,
    marginRight: spacing.sm,
  },
  cardResponse: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    marginBottom: spacing.xs,
  },
  toggleButton: {
    minHeight: touchTarget,
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.xs,
  },
  toggleText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    textDecorationLine: 'underline',
  },
  cardMeta: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
});

export default ResponsesScreen;
