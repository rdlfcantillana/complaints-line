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
import { getMyComplaints } from '../api/complaints';
import { subscribeRealtime } from '../api/realtime';
import ComplaintFormModal from '../components/ComplaintFormModal';
import Screen from '../components/Screen';
import StatusBadge from '../components/StatusBadge';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/ScreenState';
import { formatCoordinates, formatDate } from '../lib/format';
import theme, {
  colors,
  fontSize,
  fontWeight,
  radius,
  spacing,
  touchTarget,
} from '../theme';

const MAX_DESCRIPTION_LENGTH = 120;

const HomeScreen = () => {
  const isFocused = useIsFocused();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);

  const loadComplaints = async ({ refresh = false, silent = false } = {}) => {
    if (refresh) {
      setIsRefreshing(true);
    } else if (!silent) {
      setIsLoading(true);
    }
    if (!silent) setError('');

    try {
      const result = await getMyComplaints();
      setItems(Array.isArray(result && result.items) ? result.items : []);
      if (silent) setError('');
    } catch (loadError) {
      if (!silent) {
        setError(
          loadError && loadError.message
            ? loadError.message
            : 'No pudimos cargar tus quejas.',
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
      loadComplaints();
    }
  }, [isFocused]);

  useEffect(() => {
    if (!isFocused) return undefined;
    const reload = () => loadComplaints({ silent: true });
    const unsubscribeCreated = subscribeRealtime('complaint.created', reload);
    const unsubscribeUpdated = subscribeRealtime('complaint.updated', reload);
    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
    };
  }, [isFocused]);

  const handleRefresh = () => {
    loadComplaints({ refresh: true });
  };

  const renderComplaint = ({ item }) => <ComplaintCard complaint={item} />;

  const renderContent = () => {
    if (isLoading && items.length === 0) {
      return <LoadingState />;
    }

    if (error) {
      return (
        <ErrorState
          message={error || 'No pudimos cargar tus quejas.'}
          onRetry={() => loadComplaints()}
        />
      );
    }

    return (
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderComplaint}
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
            title="Aún no has creado quejas"
            message="Pulsa el botón + para registrar tu primera queja."
          />
        }
      />
    );
  };

  return (
    <Screen>
      <View style={styles.container}>
        <Text style={styles.title}>Mis quejas</Text>
        <View style={styles.content}>{renderContent()}</View>

        <TouchableOpacity
          style={styles.fab}
          onPress={() => setIsModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Crear queja"
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>

        <ComplaintFormModal
          visible={isModalVisible}
          onClose={() => setIsModalVisible(false)}
          onCreated={() => loadComplaints()}
        />
      </View>
    </Screen>
  );
};

const ComplaintCard = ({ complaint }) => {
  const [showFullDescription, setShowFullDescription] = useState(false);
  const description =
    complaint && typeof complaint.description === 'string'
      ? complaint.description
      : '';
  const isLongDescription = description.length > MAX_DESCRIPTION_LENGTH;
  const visibleDescription =
    showFullDescription || !isLongDescription
      ? description
      : `${description.slice(0, MAX_DESCRIPTION_LENGTH)}…`;
  const typeName =
    complaint && complaint.type && complaint.type.name
      ? complaint.type.name
      : 'Sin tipo';
  const coordinates = formatCoordinates(
    complaint ? complaint.locationLat : null,
    complaint ? complaint.locationLon : null,
  );
  const createdAt = formatDate(complaint ? complaint.createdAt : null);

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardType}>{typeName}</Text>
        <StatusBadge status={complaint ? complaint.status : null} />
      </View>
      <Text style={styles.cardDescription}>{visibleDescription}</Text>
      {isLongDescription ? (
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setShowFullDescription((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={showFullDescription ? 'Ver menos' : 'Ver más'}
        >
          <Text style={styles.toggleText}>
            {showFullDescription ? 'Ver menos' : 'Ver más'}
          </Text>
        </TouchableOpacity>
      ) : null}
      {createdAt ? <Text style={styles.cardMeta}>{createdAt}</Text> : null}
      {coordinates ? (
        <Text style={styles.cardMeta}>{coordinates}</Text>
      ) : null}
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
    paddingBottom: spacing.xxl + spacing.xl,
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
  cardDescription: {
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
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 60,
    height: 60,
    minWidth: 56,
    minHeight: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  fabText: {
    color: colors.onPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
});

export default HomeScreen;
