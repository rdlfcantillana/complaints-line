import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors, fontSize, fontWeight, spacing } from '../theme';

const ErrorText = ({ message, style }) => {
  if (!message) return null;

  return (
    <Text
      style={[styles.text, style]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      {message}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    color: colors.danger,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    marginTop: spacing.xs,
  },
});

export default ErrorText;
