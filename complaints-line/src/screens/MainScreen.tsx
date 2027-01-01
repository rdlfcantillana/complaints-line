import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import Screen from '../components/Screen';
import Button from '../components/Button';
import StatusBadge from '../components/StatusBadge';
import { useTheme } from '../context/ThemeContext';
import useReducedMotion from '../hooks/useReducedMotion';
import {
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  radius,
  spacing,
  type Palette,
} from '../theme';
import type { RootStackParamList } from '../navigation/types';

const STEPS = [
  { label: 'Recibida', state: 'done' },
  { label: 'En revisión', state: 'current' },
  { label: 'Resuelta', state: 'pending' },
];

// Vista previa del producto: una queja de ejemplo con su estado y avance.
// Es contenido ilustrativo del flujo real, no decoracion vacia.
const TicketPreview = () => {
  const { colors, elevations } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.ticket, elevations.raised]}>
      <View style={styles.ticketHeader}>
        <Text style={styles.ticketType}>Alumbrado</Text>
        <StatusBadge status="EN_PROCESO" />
      </View>
      <Text style={styles.ticketDescription}>
        Luminaria apagada frente a la plaza del barrio.
      </Text>
      <View style={styles.ticketDivider} />
      <View style={styles.timeline}>
        {STEPS.map((step, index) => (
          <View key={step.label} style={styles.stepRow}>
            <View style={styles.stepMarker}>
              <View
                style={[
                  styles.stepDot,
                  step.state === 'done' && styles.stepDotDone,
                  step.state === 'current' && styles.stepDotCurrent,
                ]}
              />
              {index < STEPS.length - 1 ? (
                <View
                  style={[
                    styles.stepLine,
                    step.state === 'done' && styles.stepLineDone,
                  ]}
                />
              ) : null}
            </View>
            <Text
              style={[
                styles.stepLabel,
                step.state === 'current' && styles.stepLabelCurrent,
                step.state === 'pending' && styles.stepLabelPending,
              ]}
            >
              {step.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

type MainScreenProps = StackScreenProps<RootStackParamList, 'Main'>;

const MainScreen = ({ navigation }: MainScreenProps) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const reducedMotion = useReducedMotion();

  const initial = reducedMotion ? 1 : 0;
  const posterAnim = useRef(new Animated.Value(initial)).current;
  const ticketAnim = useRef(new Animated.Value(initial)).current;
  const actionsAnim = useRef(new Animated.Value(initial)).current;

  useEffect(() => {
    if (reducedMotion) {
      posterAnim.setValue(1);
      ticketAnim.setValue(1);
      actionsAnim.setValue(1);
      return undefined;
    }

    posterAnim.setValue(0);
    ticketAnim.setValue(0);
    actionsAnim.setValue(0);

    const useNativeDriver = Platform.OS !== 'web';
    const sequence = Animated.stagger(90, [
      Animated.timing(posterAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
      Animated.timing(ticketAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
      Animated.timing(actionsAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver,
      }),
    ]);
    sequence.start();
    return () => sequence.stop();
  }, [reducedMotion, posterAnim, ticketAnim, actionsAnim]);

  const rise = (value: Animated.Value) => ({
    opacity: value,
    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [16, 0],
        }),
      },
    ],
  });

  return (
    <Screen scroll edges={['top', 'bottom', 'left', 'right']} style={styles.screen}>
      <View style={styles.brandRow}>
        <View style={styles.brandMark}>
          <Icon name="megaphone" size={19} color={colors.onPrimary} />
        </View>
        <Text style={styles.brandName} accessibilityRole="header">
          Línea de Quejas
        </Text>
      </View>

      <View style={styles.poster}>
        <Animated.View style={rise(posterAnim)}>
          <Text style={styles.headline}>Tu barrio se escucha.</Text>
          <Text style={styles.lede}>
            Reporta problemas de agua, alumbrado o basura. Sigue tu queja paso a paso.
          </Text>
        </Animated.View>

        <Animated.View
          style={[styles.ticketWrap, rise(ticketAnim)]}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <TicketPreview />
        </Animated.View>
      </View>

      <Animated.View style={rise(actionsAnim)}>
        <Button
          title="Iniciar sesión"
          accessibilityLabel="Iniciar sesión"
          onPress={() => navigation.navigate('Login')}
          style={styles.button}
        />
        <Button
          title="Registrarme"
          accessibilityLabel="Registrarme"
          variant="secondary"
          onPress={() => navigation.navigate('Register')}
          style={styles.button}
        />
        <Text style={styles.note}>Gratuito y para toda la comunidad.</Text>
      </Animated.View>
    </Screen>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    screen: {
      flexGrow: 1,
      paddingTop: spacing.sm,
      paddingBottom: spacing.lg,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    brandMark: {
      width: 36,
      height: 36,
      borderRadius: radius.sm,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.sm + 2,
    },
    brandName: {
      color: colors.textPrimary,
      fontSize: fontSize.lg,
      fontWeight: fontWeight.bold,
      letterSpacing: letterSpacing.title,
    },
    poster: {
      flex: 1,
      justifyContent: 'center',
      paddingVertical: spacing.xxl,
    },
    headline: {
      color: colors.textPrimary,
      fontSize: fontSize.display,
      lineHeight: lineHeight.display,
      fontWeight: fontWeight.heavy,
      letterSpacing: letterSpacing.display,
    },
    lede: {
      color: colors.textSecondary,
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
      marginTop: spacing.md,
      maxWidth: 340,
    },
    ticketWrap: {
      marginTop: spacing.xxl,
    },
    ticket: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    ticketHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.sm,
    },
    ticketType: {
      color: colors.textPrimary,
      fontSize: fontSize.md,
      fontWeight: fontWeight.bold,
      marginRight: spacing.sm,
    },
    ticketDescription: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
    },
    ticketDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: spacing.md,
    },
    timeline: {
      paddingTop: spacing.xs,
    },
    stepRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    stepMarker: {
      width: 16,
      alignItems: 'center',
      alignSelf: 'stretch',
    },
    stepDot: {
      width: 10,
      height: 10,
      borderRadius: radius.pill,
      backgroundColor: colors.border,
      marginTop: 5,
    },
    stepDotDone: {
      backgroundColor: colors.primary,
    },
    stepDotCurrent: {
      backgroundColor: colors.accentInk,
    },
    stepLine: {
      width: 2,
      height: 18,
      backgroundColor: colors.border,
      marginVertical: 2,
    },
    stepLineDone: {
      backgroundColor: colors.primary,
    },
    stepLabel: {
      color: colors.textPrimary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      fontWeight: fontWeight.medium,
      marginLeft: spacing.xs + 2,
    },
    stepLabelCurrent: {
      fontWeight: fontWeight.bold,
    },
    stepLabelPending: {
      color: colors.textSecondary,
      fontWeight: fontWeight.regular,
    },
    button: {
      marginBottom: spacing.md,
    },
    note: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      textAlign: 'center',
      marginTop: spacing.xs,
    },
  });

export default MainScreen;
