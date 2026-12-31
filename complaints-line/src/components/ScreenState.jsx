import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../context/ThemeContext';
import { fontSize, fontWeight, lineHeight, spacing } from '../theme';
import Button from './Button';

export const LoadingState = ({ message = 'Cargando…' }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View
      style={styles.container}
      accessibilityRole="progressbar"
      accessibilityLabel={message}
    >
      <View style={styles.tile}>
        <ActivityIndicator color={colors.primary} />
      </View>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
};

export const ErrorState = ({
  message,
  onRetry,
  retryLabel = 'Reintentar',
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <View style={[styles.tile, styles.tileError]}>
        <Icon name="alert-circle-outline" size={32} color={colors.danger} />
      </View>
      <Text style={styles.title}>Algo salió mal</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {onRetry ? (
        <Button
          title={retryLabel}
          accessibilityLabel={retryLabel}
          onPress={onRetry}
          icon="refresh-outline"
          style={styles.retry}
        />
      ) : null}
    </View>
  );
};

export const EmptyState = ({ title, message, icon = 'file-tray-outline' }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <View style={styles.tile}>
        <Icon name={icon} size={32} color={colors.primary} />
      </View>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </View>
  );
};

const createStyles = (colors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.xxxl,
    },
    tile: {
      width: 72,
      height: 72,
      borderRadius: 24,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: spacing.lg,
    },
    tileError: {
      backgroundColor: colors.dangerBg,
    },
    title: {
      color: colors.textPrimary,
      fontSize: fontSize.lg,
      lineHeight: lineHeight.lg,
      fontWeight: fontWeight.bold,
      textAlign: 'center',
      marginBottom: spacing.xs,
    },
    message: {
      color: colors.textSecondary,
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
      textAlign: 'center',
      maxWidth: 300,
      marginTop: spacing.xs,
    },
    retry: {
      marginTop: spacing.xl,
      minWidth: 180,
    },
  });
