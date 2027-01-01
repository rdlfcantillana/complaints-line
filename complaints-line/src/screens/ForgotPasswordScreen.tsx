import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import InlineMessage from '../components/InlineMessage';
import { forgotPassword } from '../api/auth';
import {
  validateForgotPasswordForm,
  hasErrors,
  type FormErrors,
} from '../lib/validation';
import { getErrorMessage } from '../lib/errors';
import { useTheme } from '../context/ThemeContext';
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

type ForgotPasswordScreenProps = StackScreenProps<
  RootStackParamList,
  'ForgotPassword'
>;

const ForgotPasswordScreen = ({ navigation }: ForgotPasswordScreenProps) => {
  const { colors, elevations } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSendCode = async () => {
    setSubmitError('');
    setSuccessMessage('');
    const nextErrors = validateForgotPasswordForm({ email });
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setSuccessMessage('Si el correo está registrado, recibirás un código de recuperación.');
    } catch (error) {
      setSubmitError(
        getErrorMessage(error, 'No pudimos enviar el código. Intenta de nuevo.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Recuperar contraseña
        </Text>
        <Text style={styles.subtitle}>
          Te enviaremos un código de recuperación a tu correo electrónico.
        </Text>
      </View>

      <View style={[styles.card, elevations.card]}>
        <Input
          label="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          textContentType="emailAddress"
          accessibilityLabel="Correo electrónico"
          error={errors.email}
        />

        {submitError ? (
          <InlineMessage
            tone="error"
            message={submitError}
            style={styles.message}
          />
        ) : null}
        {successMessage ? (
          <InlineMessage
            tone="success"
            message={successMessage}
            style={styles.message}
          />
        ) : null}

        <Button
          title="Enviar código"
          accessibilityLabel="Enviar código"
          onPress={handleSendCode}
          loading={isSubmitting}
          disabled={isSubmitting}
        />
      </View>

      <Button
        title="Volver a iniciar sesión"
        accessibilityLabel="Volver a iniciar sesión"
        variant="secondary"
        onPress={() => navigation.navigate('Login')}
        style={styles.backButton}
      />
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
    message: {
      marginBottom: spacing.lg,
    },
    backButton: {
      marginTop: spacing.md,
    },
  });

export default ForgotPasswordScreen;
