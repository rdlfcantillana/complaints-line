import React, { useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import ErrorText from '../components/ErrorText';
import { forgotPassword } from '../api/auth';
import { validateForgotPasswordForm, hasErrors } from '../lib/validation';
import { colors, fontSize, fontWeight, spacing } from '../theme';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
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
        error && error.message
          ? error.message
          : 'No pudimos enviar el código. Intenta de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>Recuperar contraseña</Text>
      <Text style={styles.subtitle}>
        Te enviaremos un código de recuperación a tu correo electrónico.
      </Text>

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

      {submitError ? <ErrorText message={submitError} style={styles.spacing} /> : null}
      {successMessage ? (
        <Text style={styles.success} accessibilityLiveRegion="polite">
          {successMessage}
        </Text>
      ) : null}

      <Button
        title="Enviar código"
        accessibilityLabel="Enviar código"
        onPress={handleSendCode}
        loading={isSubmitting}
        disabled={isSubmitting}
        style={styles.sendButton}
      />
      <Button
        title="Volver a iniciar sesión"
        accessibilityLabel="Volver a iniciar sesión"
        variant="secondary"
        onPress={() => navigation.navigate('Login')}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    marginBottom: spacing.xl,
  },
  spacing: {
    marginBottom: spacing.md,
  },
  success: {
    color: colors.success,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    marginBottom: spacing.md,
  },
  sendButton: {
    marginBottom: spacing.md,
  },
});

export default ForgotPasswordScreen;
