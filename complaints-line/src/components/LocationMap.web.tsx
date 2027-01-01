import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../context/ThemeContext';
import { fontSize, lineHeight, radius, spacing, type Palette } from '../theme';

export interface MapCoordinate {
  latitude: number;
  longitude: number;
}

export interface LocationMapProps {
  latitude: number | null;
  longitude: number | null;
  onPick?: (coordinate: MapCoordinate) => void;
}

const LocationMap = (_props: LocationMapProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Icon name="map-outline" size={20} color={colors.primary} style={styles.icon} />
      <Text style={styles.text}>
        El mapa solo está disponible en la app móvil. Usa "Usar mi ubicación".
      </Text>
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      borderRadius: radius.md,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      backgroundColor: colors.primarySoft,
    },
    icon: {
      marginTop: 1,
      marginRight: spacing.sm,
    },
    text: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
    },
  });

export default LocationMap;
