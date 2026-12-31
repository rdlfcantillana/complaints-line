import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import {
  getComplaintMessages,
  getMyComplaints,
  reopenComplaint,
} from '../api/complaints';
import { subscribeRealtime } from '../api/realtime';
import Button from '../components/Button';
import CommentModal from '../components/CommentModal';
import ComplaintFormModal from '../components/ComplaintFormModal';
import ErrorText from '../components/ErrorText';
import RatingModal from '../components/RatingModal';
import Screen from '../components/Screen';
import StatusBadge from '../components/StatusBadge';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/ScreenState';
import { formatCoordinates, formatDate } from '../lib/format';
import { cancelReasonLabel } from '../lib/status';
import theme, {
  colors,
  fontSize,
  fontWeight,
  radius,
  spacing,
  touchTarget,
} from '../theme';

const MAX_DESCRIPTION_LENGTH = 120;

function confirmReopen() {
  const message =
    '¿Seguro que quieres reabrir esta queja? Volverá a estado en proceso.';
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
      return Promise.resolve(window.confirm(message));
    }
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    Alert.alert(
      'Reabrir queja',
      message,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => finish(false) },
        { text: 'Reabrir', style: 'destructive', onPress: () => finish(true) },
      ],
      { cancelable: true, onDismiss: () => finish(false) },
    );
  });
}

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

  const renderComplaint = ({ item }) => (
    <ComplaintCard complaint={item} onChanged={() => loadComplaints({ silent: true })} />
  );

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

const ComplaintCard = ({ complaint, onChanged }) => {
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isReopening, setIsReopening] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [messages, setMessages] = useState([]);
  const [messagesStatus, setMessagesStatus] = useState('idle');
  const [messagesError, setMessagesError] = useState('');
  const [isRatingModalVisible, setIsRatingModalVisible] = useState(false);
  const [isCommentModalVisible, setIsCommentModalVisible] = useState(false);
  const complaintId = complaint && complaint.id ? complaint.id : null;
  const status = complaint ? complaint.status : null;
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
  const rating = complaint ? complaint.rating : null;
  const ratingComment =
    complaint && typeof complaint.ratingComment === 'string'
      ? complaint.ratingComment.trim()
      : '';
  const isCancelled = status === 'ANULADA';
  const isResolved = status === 'REALIZADO' && !isCancelled;
  const cancelNote =
    complaint && typeof complaint.cancelNote === 'string'
      ? complaint.cancelNote.trim()
      : '';

  const loadMessages = async ({ silent = false } = {}) => {
    if (!complaintId) return;
    if (!silent) {
      setMessagesStatus('loading');
      setMessagesError('');
    }
    try {
      const list = await getComplaintMessages(complaintId);
      setMessages(Array.isArray(list) ? list : []);
      setMessagesStatus('loaded');
      setMessagesError('');
    } catch (loadError) {
      if (!silent) {
        setMessagesStatus('error');
        setMessagesError(
          loadError && loadError.message
            ? loadError.message
            : 'No pudimos cargar tus comentarios.',
        );
      }
    }
  };

  useEffect(() => {
    if (isExpanded && complaintId) {
      loadMessages();
    }
  }, [isExpanded, complaintId]);

  const handleReopen = async () => {
    if (!complaintId || isReopening) return;
    setActionMessage('');
    setActionError('');
    const confirmed = await confirmReopen();
    if (!confirmed) return;
    setIsReopening(true);
    try {
      await reopenComplaint(complaintId);
      setActionMessage('Queja reabierta');
      if (onChanged) await onChanged();
    } catch (reopenError) {
      setActionError(
        reopenError && reopenError.message
          ? reopenError.message
          : 'No pudimos reabrir la queja. Intenta de nuevo.',
      );
    } finally {
      setIsReopening(false);
    }
  };

  const handleRatingSuccess = () => {
    setActionMessage('Gracias por tu calificación');
    setActionError('');
    if (onChanged) onChanged();
  };

  const handleCommentSuccess = () => {
    setActionMessage('Comentario enviado');
    setActionError('');
    loadMessages({ silent: true });
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardType}>{typeName}</Text>
        <StatusBadge status={status} />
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

      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => setIsExpanded((value) => !value)}
        accessibilityRole="button"
        accessibilityLabel={isExpanded ? 'Ocultar detalle' : 'Ver detalle'}
      >
        <Text style={styles.toggleText}>
          {isExpanded ? 'Ocultar detalle' : 'Ver detalle'}
        </Text>
      </TouchableOpacity>

      {isExpanded ? (
        <View style={styles.detailArea}>
          {isCancelled ? (
            <View style={styles.cancelledBlock}>
              <StatusBadge status={status} />
              <Text style={styles.cancelledReason}>
                {`Motivo: ${cancelReasonLabel(
                  complaint ? complaint.cancelReason : null,
                )}`}
              </Text>
              {cancelNote ? (
                <Text style={styles.cancelledNote}>{cancelNote}</Text>
              ) : null}
            </View>
          ) : null}

          {isResolved ? (
            <View style={styles.resolvedBlock}>
              {rating == null ? (
                <Button
                  title="Calificar servicio"
                  variant="secondary"
                  onPress={() => setIsRatingModalVisible(true)}
                  accessibilityLabel="Calificar servicio"
                  style={styles.actionButton}
                />
              ) : (
                <View style={styles.ratingBlock}>
                  <Text style={styles.ratingText}>{`Tu calificación: ${rating}/5`}</Text>
                  {ratingComment ? (
                    <Text style={styles.ratingComment}>{ratingComment}</Text>
                  ) : null}
                </View>
              )}
              <Button
                title="Reabrir queja"
                variant="secondary"
                onPress={handleReopen}
                loading={isReopening}
                disabled={isReopening}
                accessibilityLabel="Reabrir queja"
                style={styles.actionButton}
              />
            </View>
          ) : null}

          {!isCancelled ? (
            <Button
              title="Comentar"
              variant="secondary"
              onPress={() => setIsCommentModalVisible(true)}
              accessibilityLabel="Comentar"
              style={styles.actionButton}
            />
          ) : null}

          {actionError ? (
            <ErrorText message={actionError} style={styles.actionFeedback} />
          ) : null}
          {actionMessage ? (
            <Text
              style={styles.successText}
              accessibilityLiveRegion="polite"
            >
              {actionMessage}
            </Text>
          ) : null}

          <Text style={styles.sectionTitle}>Tus comentarios</Text>
          {messagesStatus === 'loading' ? (
            <Text style={styles.commentsInfo}>Cargando comentarios…</Text>
          ) : null}
          {messagesStatus === 'error' ? (
            <View>
              <ErrorText message={messagesError} />
              <TouchableOpacity
                style={styles.toggleButton}
                onPress={() => loadMessages()}
                accessibilityRole="button"
                accessibilityLabel="Reintentar cargar comentarios"
              >
                <Text style={styles.toggleText}>Reintentar</Text>
              </TouchableOpacity>
            </View>
          ) : null}
          {messagesStatus === 'loaded' && messages.length === 0 ? (
            <Text style={styles.commentsInfo}>Aún no has escrito comentarios.</Text>
          ) : null}
          {messagesStatus === 'loaded'
            ? messages.map((message) => {
                const messageDate = formatDate(message ? message.createdAt : null);
                return (
                  <View key={message.id} style={styles.messageItem}>
                    <Text style={styles.messageBody}>
                      {message && typeof message.body === 'string'
                        ? message.body
                        : ''}
                    </Text>
                    {messageDate ? (
                      <Text style={styles.messageDate}>{messageDate}</Text>
                    ) : null}
                  </View>
                );
              })
            : null}
        </View>
      ) : null}

      <RatingModal
        visible={isRatingModalVisible}
        complaintId={complaintId}
        onClose={() => setIsRatingModalVisible(false)}
        onSuccess={handleRatingSuccess}
      />
      <CommentModal
        visible={isCommentModalVisible}
        complaintId={complaintId}
        onClose={() => setIsCommentModalVisible(false)}
        onSuccess={handleCommentSuccess}
      />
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
  detailArea: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  resolvedBlock: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  cancelledBlock: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  cancelledReason: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  cancelledNote: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  actionButton: {
    marginBottom: spacing.sm,
  },
  ratingBlock: {
    marginBottom: spacing.xs,
  },
  ratingText: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  ratingComment: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
  actionFeedback: {
    marginBottom: spacing.sm,
  },
  successText: {
    color: colors.success,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  commentsInfo: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: spacing.xs,
  },
  messageItem: {
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginTop: spacing.xs,
  },
  messageBody: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
  },
  messageDate: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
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
