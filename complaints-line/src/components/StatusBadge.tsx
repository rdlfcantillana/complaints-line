import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getStatusPresentation } from '../lib/status';
import { useTheme } from '../context/ThemeContext';
import { fontSize, fontWeight, letterSpacing, radius, spacing } from '../theme';

export interface StatusBadgeProps {
  status?: string | null;
}

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(), []);
  const { label, color, backgroundColor, dotColor } = getStatusPresentation(
    status,
    colors,
  );

  return (
    <View style={[styles.badge, { backgroundColor }]} accessibilityLabel={label}>
      <View
        style={[styles.dot, { backgroundColor: dotColor }]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
};

const createStyles = () =>
  StyleSheet.create({
    badge: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md - 2,
      paddingVertical: spacing.xs + 1,
    },
    dot: {
      width: 7,
      height: 7,
      borderRadius: radius.pill,
      marginRight: spacing.xs + 2,
    },
    text: {
      fontSize: fontSize.xs,
      fontWeight: fontWeight.bold,
      letterSpacing: letterSpacing.label,
    },
  });

export default StatusBadge;
