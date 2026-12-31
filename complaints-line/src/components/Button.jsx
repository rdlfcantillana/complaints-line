import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {
  colors,
  controlHeight,
  fontSize,
  fontWeight,
  radius,
  spacing,
} from '../theme';

const Button = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  accessibilityLabel,
  style,
  textStyle,
  testID,
}) => {
  const blocked = disabled || loading;

  const containerVariant = {
    primary: styles.primary,
    secondary: styles.secondary,
    danger: styles.danger,
    link: styles.link,
  }[variant] || styles.primary;

  const textVariant = {
    primary: styles.textOnPrimary,
    secondary: styles.textSecondary,
    danger: styles.textOnPrimary,
    link: styles.textLink,
  }[variant] || styles.textOnPrimary;

  const indicatorColor =
    variant === 'secondary' || variant === 'link'
      ? colors.primary
      : colors.onPrimary;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        containerVariant,
        blocked && styles.disabled,
        style,
      ]}
      onPress={blocked ? undefined : onPress}
      disabled={blocked}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: blocked, busy: loading }}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={indicatorColor} />
      ) : (
        <Text style={[styles.text, textVariant, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    minHeight: controlHeight,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  link: {
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.sm,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    textAlign: 'center',
  },
  textOnPrimary: {
    color: colors.onPrimary,
  },
  textSecondary: {
    color: colors.primary,
  },
  textLink: {
    color: colors.primary,
    textDecorationLine: 'underline',
  },
});

export default Button;
