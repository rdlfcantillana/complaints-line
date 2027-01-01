import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  LayoutAnimation,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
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
import InlineMessage from '../components/InlineMessage';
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
import { getErrorMessage } from '../lib/errors';
import { useTheme } from '../context/ThemeContext';
import useReducedMotion from '../hooks/useReducedMotion';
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
import type { Complaint, ComplaintMessage } from '../types';

const MAX_DESCRIPTION_LENGTH = 120;
const STARS = [1, 2, 3, 4, 5];
const keyExtractor = (item: Complaint) => item.id;

function confirmReopen(): Promise<boolean> {
  const message =
    '¿Seguro que quieres reabrir esta queja? Volverá a estado en proceso.';
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
      return Promise.resolve(window.confirm(message));
    }
    return Promise.resolve(true);
  }
  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (value: boolean) => {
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
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [items, setItems] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);

  const loadComplaints = useCallback(
    async ({ refresh = false, silent = false }: { refresh?: boolean; silent?: boolean } = {}) => {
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
          setError(getErrorMessage(loadError, 'No pudimos cargar tus quejas.'));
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
      loadComplaints();
    }
  }, [isFocused, loadComplaints]);

  useEffect(() => {
    if (!isFocused) return undefined;
    const reload = () => loadComplaints({ silent: true });
    const unsubscribeCreated = subscribeRealtime('complaint.created', reload);
    const unsubscribeUpdated = subscribeRealtime('complaint.updated', reload);
    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
    };
  }, [isFocused, loadComplaints]);

  const handleRefresh = useCallback(() => {
    loadComplaints({ refresh: true });
  }, [loadComplaints]);

  const handleChanged = useCallback(() => {
    loadComplaints({ silent: true });
  }, [loadComplaints]);

  const renderComplaint = useCallback(
    ({ item }: ListRenderItemInfo<Complaint>) => (
      <ComplaintCard complaint={item} onChanged={handleChanged} />
    ),
    [handleChanged],
  );

  const countLabel =
    items.length === 1 ? '1 queja registrada' : `${items.length} quejas registradas`;

  const renderContent = () => {
    if (isLoading && items.length === 0) {
      return <LoadingState message="Cargando tus quejas…" />;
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
        keyExtractor={keyExtractor}
        renderItem={renderComplaint}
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
            icon="document-text-outline"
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
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">
            Mis quejas
          </Text>
          {!isLoading && !error && items.length > 0 ? (
            <Text style={styles.subtitle}>{countLabel}</Text>
          ) : null}
        </View>
        <View style={styles.content}>{renderContent()}</View>

        <Pressable
          style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
          onPress={() => setIsModalVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Crear queja"
          accessibilityHint="Abre el formulario para registrar una queja nueva"
        >
          <Icon name="add" size={30} color={colors.onAccent} />
        </Pressable>

        <ComplaintFormModal
          visible={isModalVisible}
          onClose={() => setIsModalVisible(false)}
          onCreated={() => loadComplaints()}
        />
      </View>
    </Screen>
  );
};

export interface ComplaintCardProps {
  complaint: Complaint;
  onChanged?: () => void | Promise<void>;
}

type MessagesStatus = 'idle' | 'loading' | 'loaded' | 'error';

const ComplaintCard = React.memo(function ComplaintCard({
  complaint,
  onChanged,
}: ComplaintCardProps) {
  const { colors, elevations } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reducedMotion = useReducedMotion();
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isReopening, setIsReopening] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [messages, setMessages] = useState<ComplaintMessage[]>([]);
  const [messagesStatus, setMessagesStatus] = useState<MessagesStatus>('idle');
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

  const loadMessages = async ({ silent = false }: { silent?: boolean } = {}) => {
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
          getErrorMessage(loadError, 'No pudimos cargar tus comentarios.'),
        );
      }
    }
  };

  useEffect(() => {
    if (isExpanded && complaintId) {
      loadMessages();
    }
  }, [isExpanded, complaintId]);

  const handleToggleExpanded = () => {
    if (!reducedMotion) {
      try {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      } catch (error) {
        // Si la animación de layout no está disponible, el cambio se aplica igual.
      }
    }
    setIsExpanded((value) => !value);
  };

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
        getErrorMessage(
          reopenError,
          'No pudimos reabrir la queja. Intenta de nuevo.',
        ),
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
    <View style={[styles.card, elevations.card]}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardType}>{typeName}</Text>
        <StatusBadge status={status} />
      </View>
      <Text style={styles.cardDescription}>{visibleDescription}</Text>
      {isLongDescription ? (
        <Pressable
          style={styles.inlineToggle}
          onPress={() => setShowFullDescription((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={showFullDescription ? 'Ver menos' : 'Ver más'}
        >
          <Text style={styles.toggleText}>
            {showFullDescription ? 'Ver menos' : 'Ver más'}
          </Text>
          <Icon
            name={showFullDescription ? 'chevron-up' : 'chevron-down'}
            size={15}
            color={colors.primary}
            style={styles.toggleIcon}
          />
        </Pressable>
      ) : null}

      {createdAt || coordinates ? (
        <View style={styles.metaGroup}>
          {createdAt ? (
            <View style={styles.metaRow}>
              <Icon name="calendar-outline" size={15} color={colors.textSecondary} />
              <Text style={styles.cardMeta}>{createdAt}</Text>
            </View>
          ) : null}
          {coordinates ? (
            <View style={styles.metaRow}>
              <Icon name="location-outline" size={15} color={colors.textSecondary} />
              <Text style={styles.cardMeta}>{coordinates}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <Pressable
        style={styles.detailToggle}
        onPress={handleToggleExpanded}
        accessibilityRole="button"
        accessibilityLabel={isExpanded ? 'Ocultar detalle' : 'Ver detalle'}
        accessibilityState={{ expanded: isExpanded }}
      >
        <Text style={styles.detailToggleText}>
          {isExpanded ? 'Ocultar detalle' : 'Ver detalle'}
        </Text>
        <Icon
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.primary}
        />
      </Pressable>

      {isExpanded ? (
        <View style={styles.detailArea}>
          {isCancelled ? (
            <View style={styles.cancelledBlock}>
              <Icon
                name="ban-outline"
                size={18}
                color={colors.textSecondary}
                style={styles.cancelledIcon}
              />
              <View style={styles.cancelledText}>
                <Text style={styles.cancelledReason}>
                  {`Motivo: ${cancelReasonLabel(
                    complaint ? complaint.cancelReason : null,
                  )}`}
                </Text>
                {cancelNote ? (
                  <Text style={styles.cancelledNote}>{cancelNote}</Text>
                ) : null}
              </View>
            </View>
          ) : null}

          {isResolved ? (
            <View style={styles.detailActions}>
              {rating == null ? (
                <Button
                  title="Calificar servicio"
                  variant="secondary"
                  icon="star-outline"
                  onPress={() => setIsRatingModalVisible(true)}
                  accessibilityLabel="Calificar servicio"
                />
              ) : (
                <View style={styles.ratingBlock}>
                  <View style={styles.ratingRow}>
                    <View
                      style={styles.ratingStars}
                      accessibilityElementsHidden
                      importantForAccessibility="no"
                    >
                      {STARS.map((value) => (
                        <Icon
                          key={value}
                          name={value <= rating ? 'star' : 'star-outline'}
                          size={16}
                          color={
                            value <= rating ? colors.accentInk : colors.borderStrong
                          }
                        />
                      ))}
                    </View>
                    <Text style={styles.ratingText}>
                      {`Tu calificación: ${rating}/5`}
                    </Text>
                  </View>
                  {ratingComment ? (
                    <Text style={styles.ratingComment}>{ratingComment}</Text>
                  ) : null}
                </View>
              )}
              <Button
                title="Reabrir queja"
                variant="secondary"
                icon="refresh-outline"
                onPress={handleReopen}
                loading={isReopening}
                disabled={isReopening}
                accessibilityLabel="Reabrir queja"
              />
            </View>
          ) : null}

          {!isCancelled ? (
            <Button
              title="Comentar"
              variant="secondary"
              icon="chatbubble-ellipses-outline"
              onPress={() => setIsCommentModalVisible(true)}
              accessibilityLabel="Comentar"
              style={styles.commentButton}
            />
          ) : null}

          {actionError ? (
            <ErrorText message={actionError} style={styles.feedback} />
          ) : null}
          {actionMessage ? (
            <InlineMessage
              tone="success"
              message={actionMessage}
              style={styles.feedback}
            />
          ) : null}

          <Text style={styles.sectionTitle}>Tus comentarios</Text>
          {messagesStatus === 'loading' ? (
            <Text style={styles.commentsInfo}>Cargando comentarios…</Text>
          ) : null}
          {messagesStatus === 'error' ? (
            <View>
              <ErrorText message={messagesError} />
              <Pressable
                style={styles.retryRow}
                onPress={() => loadMessages()}
                accessibilityRole="button"
                accessibilityLabel="Reintentar cargar comentarios"
              >
                <Text style={styles.toggleText}>Reintentar</Text>
              </Pressable>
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
      paddingBottom: spacing.huge * 2,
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
      marginBottom: spacing.sm,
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
    cardDescription: {
      color: colors.textPrimary,
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
    },
    inlineToggle: {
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
    metaGroup: {
      marginTop: spacing.xs,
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
      fontVariant: ['tabular-nums'],
    },
    detailToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: touchTarget,
      marginTop: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: spacing.xs,
    },
    detailToggleText: {
      color: colors.primary,
      fontSize: fontSize.md,
      fontWeight: fontWeight.medium,
    },
    detailArea: {
      marginTop: spacing.xs,
      paddingTop: spacing.xs,
    },
    cancelledBlock: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: colors.disabled,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    cancelledIcon: {
      marginTop: 2,
      marginRight: spacing.sm,
    },
    cancelledText: {
      flex: 1,
    },
    cancelledReason: {
      color: colors.textPrimary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      fontWeight: fontWeight.medium,
    },
    cancelledNote: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginTop: spacing.xs,
    },
    detailActions: {
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    ratingBlock: {
      backgroundColor: colors.accentSoft,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.xs,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    ratingStars: {
      flexDirection: 'row',
      marginRight: spacing.sm,
    },
    ratingText: {
      color: colors.textPrimary,
      fontSize: fontSize.md,
      fontWeight: fontWeight.medium,
    },
    ratingComment: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginTop: spacing.xs,
    },
    commentButton: {
      marginBottom: spacing.sm,
    },
    feedback: {
      marginBottom: spacing.sm,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: fontSize.md,
      fontWeight: fontWeight.bold,
      marginTop: spacing.sm,
      marginBottom: spacing.sm,
    },
    commentsInfo: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginBottom: spacing.xs,
    },
    retryRow: {
      minHeight: touchTarget,
      justifyContent: 'center',
      alignSelf: 'flex-start',
    },
    messageItem: {
      backgroundColor: colors.surfaceMuted,
      borderRadius: radius.md,
      padding: spacing.md,
      marginTop: spacing.sm,
    },
    messageBody: {
      color: colors.textPrimary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
    },
    messageDate: {
      color: colors.textMuted,
      fontSize: fontSize.xs,
      lineHeight: lineHeight.xs,
      marginTop: spacing.xs,
      fontVariant: ['tabular-nums'],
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
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 8,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.28,
      shadowRadius: 18,
    },
    fabPressed: {
      backgroundColor: colors.accentPressed,
      transform: [{ scale: 0.95 }],
    },
  });

export default HomeScreen;
