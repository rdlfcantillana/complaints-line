import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../context/ThemeContext';
import { fontSize, fontWeight, lineHeight, spacing } from '../theme';

const ErrorText = ({ message, style }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!message) return null;

  return (
    <View
      style={[styles.row, style]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Icon
        name="alert-circle"
        size={16}
        color={colors.danger}
        style={styles.icon}
      />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const createStyles = (colors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    icon: {
      marginTop: 2,
      marginRight: spacing.xs + 2,
    },
    text: {
      flex: 1,
      color: colors.danger,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      fontWeight: fontWeight.medium,
    },
  });

export default ErrorText;
