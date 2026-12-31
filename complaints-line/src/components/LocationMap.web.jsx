import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontSize, radius, spacing } from '../theme';

const LocationMap = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        El mapa solo está disponible en la app móvil. Usa "Usar mi ubicación".
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  text: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
});

export default LocationMap;
