import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import ErrorText from '../components/ErrorText';
import { useAuth } from '../context/AuthContext';
import { validateLoginForm, hasErrors } from '../lib/validation';
import { colors, fontSize, fontWeight, spacing, touchTarget } from '../theme';

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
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
        error && error.message
          ? error.message
          : 'No pudimos iniciar sesión. Intenta de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>Iniciar sesión</Text>
      <Text style={styles.subtitle}>
        Ingresa con tu cédula o correo para consultar tus quejas.
      </Text>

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

      {submitError ? <ErrorText message={submitError} style={styles.error} /> : null}

      <Button
        title="Ingresar"
        accessibilityLabel="Ingresar"
        onPress={handleLogin}
        loading={isSubmitting}
        disabled={isSubmitting}
      />

      <View style={styles.links}>
        <TouchableOpacity
          style={styles.link}
          onPress={() => navigation.navigate('Register')}
          accessibilityRole="link"
          accessibilityLabel="Crear cuenta"
        >
          <Text style={styles.linkText}>Crear cuenta</Text>
        </TouchableOpacity>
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
  error: {
    marginBottom: spacing.md,
  },
  links: {
    marginTop: spacing.lg,
    alignItems: 'center',
  },
  link: {
    minHeight: touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  linkText: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
