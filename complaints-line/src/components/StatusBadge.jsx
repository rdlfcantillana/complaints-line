import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getStatusPresentation } from '../lib/status';
import { fontSize, fontWeight, radius, spacing } from '../theme';

const StatusBadge = ({ status }) => {
  const { label, color, backgroundColor } = getStatusPresentation(status);

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text
        style={[styles.text, { color }]}
        accessibilityLabel={label}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  text: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
});

export default StatusBadge;
