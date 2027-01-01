import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import InlineMessage from '../components/InlineMessage';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm, hasErrors, type FormErrors } from '../lib/validation';
import { getErrorMessage } from '../lib/errors';
import { useTheme } from '../context/ThemeContext';
import {
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  radius,
  spacing,
  touchTarget,
  type Palette,
} from '../theme';
import type { RootStackParamList } from '../navigation/types';

type LoginScreenProps = StackScreenProps<RootStackParamList, 'Login'>;

const LoginScreen = ({ navigation }: LoginScreenProps) => {
  const { login } = useAuth();
  const { colors, elevations } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    setSubmitError('');
    const nextErrors = validateLoginForm({ identifier, password });
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await login({ identifier: identifier.trim(), password });
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, 'No pudimos iniciar sesión. Intenta de nuevo.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Iniciar sesión
        </Text>
        <Text style={styles.subtitle}>
          Ingresa con tu cédula o correo para consultar tus quejas.
        </Text>
      </View>

      <View style={[styles.card, elevations.card]}>
        <Input
          label="Cédula o correo"
          value={identifier}
          onChangeText={setIdentifier}
          autoCapitalize="none"
          keyboardType="email-address"
          textContentType="username"
          accessibilityLabel="Cédula o correo"
          error={errors.identifier}
        />
        <Input
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textContentType="password"
          autoCapitalize="none"
          accessibilityLabel="Contraseña"
          error={errors.password}
        />

        {submitError ? (
          <InlineMessage
            tone="error"
            message={submitError}
            style={styles.submitError}
          />
        ) : null}

        <Button
          title="Ingresar"
          accessibilityLabel="Ingresar"
          onPress={handleLogin}
          loading={isSubmitting}
          disabled={isSubmitting}
        />
      </View>

      <View style={styles.links}>
        <View style={styles.signupRow}>
          <Text style={styles.signupPrompt}>¿No tienes cuenta?</Text>
          <TouchableOpacity
            style={styles.link}
            onPress={() => navigation.navigate('Register')}
            accessibilityRole="link"
            accessibilityLabel="Crear cuenta"
          >
            <Text style={styles.linkText}>Crear cuenta</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.link}
          onPress={() => navigation.navigate('ForgotPassword')}
          accessibilityRole="link"
          accessibilityLabel="¿Olvidaste tu contraseña?"
        >
          <Text style={styles.linkText}>¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>
      </View>
    </Screen>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    header: {
      marginBottom: spacing.xl,
    },
    title: {
      color: colors.textPrimary,
      fontSize: fontSize.xxl,
      lineHeight: lineHeight.xxl,
      fontWeight: fontWeight.heavy,
      letterSpacing: letterSpacing.title,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
      marginTop: spacing.xs,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    submitError: {
      marginBottom: spacing.lg,
    },
    links: {
      marginTop: spacing.lg,
      alignItems: 'center',
    },
    signupRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    signupPrompt: {
      color: colors.textSecondary,
      fontSize: fontSize.md,
      lineHeight: lineHeight.md,
    },
    link: {
      minHeight: touchTarget,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.sm,
    },
    linkText: {
      color: colors.primary,
      fontSize: fontSize.md,
      fontWeight: fontWeight.medium,
      textDecorationLine: 'underline',
    },
  });

export default LoginScreen;
