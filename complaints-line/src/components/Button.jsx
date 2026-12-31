import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../context/ThemeContext';
import {
  controlHeight,
  fontSize,
  fontWeight,
  letterSpacing,
  radius,
  spacing,
} from '../theme';

const VARIANTS = ['primary', 'secondary', 'danger', 'link'];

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
  icon,
  iconPosition = 'left',
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const blocked = disabled || loading;
  const tone = VARIANTS.includes(variant) ? variant : 'primary';

  const textColor = blocked
    ? colors.textSecondary
    : tone === 'primary'
      ? colors.onPrimary
      : tone === 'danger'
        ? colors.onDanger
        : colors.primary;

  const indicatorColor = textColor;

  const label = (
    <>
      {icon && iconPosition === 'left' ? (
        <Icon
          name={icon}
          size={20}
          color={textColor}
          style={styles.iconLeft}
        />
      ) : null}
      <Text style={[styles.text, { color: textColor }, textStyle]} numberOfLines={1}>
        {title}
      </Text>
      {icon && iconPosition === 'right' ? (
        <Icon
          name={icon}
          size={20}
          color={textColor}
          style={styles.iconRight}
        />
      ) : null}
    </>
  );

  return (
    <Pressable
      style={({ pressed }) => [
        styles.base,
        styles[tone],
        blocked && styles.disabledBase,
        blocked && tone === 'secondary' && styles.disabledSecondary,
        pressed && !blocked && styles[`${tone}Pressed`],
        style,
      ]}
      onPress={blocked ? undefined : onPress}
      disabled={blocked}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: blocked, busy: loading }}
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={indicatorColor} />
      ) : (
        <View style={styles.content}>{label}</View>
      )}
    </Pressable>
  );
};

const createStyles = (colors) =>
  StyleSheet.create({
    base: {
      minHeight: controlHeight,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    primary: {
      backgroundColor: colors.primary,
    },
    primaryPressed: {
      backgroundColor: colors.primaryPressed,
      transform: [{ scale: 0.985 }],
    },
    secondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    secondaryPressed: {
      backgroundColor: colors.primarySoft,
      transform: [{ scale: 0.985 }],
    },
    danger: {
      backgroundColor: colors.danger,
    },
    dangerPressed: {
      backgroundColor: colors.dangerPressed,
      transform: [{ scale: 0.985 }],
    },
    link: {
      backgroundColor: 'transparent',
      minHeight: 44,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.sm,
    },
    linkPressed: {
      opacity: 0.6,
    },
    disabledBase: {
      backgroundColor: colors.disabled,
    },
    disabledSecondary: {
      backgroundColor: colors.surfaceMuted,
      borderColor: colors.border,
    },
    text: {
      fontSize: fontSize.md,
      lineHeight: fontSize.md,
      fontWeight: fontWeight.medium,
      letterSpacing: letterSpacing.label,
      textAlign: 'center',
    },
    iconLeft: {
      marginRight: spacing.sm,
    },
    iconRight: {
      marginLeft: spacing.sm,
    },
  });

export default Button;
