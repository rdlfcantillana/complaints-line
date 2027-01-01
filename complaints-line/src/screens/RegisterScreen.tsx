import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import type { StackScreenProps } from '@react-navigation/stack';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import InlineMessage from '../components/InlineMessage';
import { register } from '../api/auth';
import { toFieldErrors } from '../lib/apiError';
import { getErrorMessage } from '../lib/errors';
import {
  validateRegisterForm,
  hasErrors,
  type FormErrors,
} from '../lib/validation';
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

type RegisterScreenProps = StackScreenProps<RootStackParamList, 'Register'>;

const RegisterScreen = ({ navigation }: RegisterScreenProps) => {
  const { colors, elevations } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [name, setName] = useState('');
  const [lastname, setLastname] = useState('');
  const [ci, setCi] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    setSubmitError('');
    const nextErrors = validateRegisterForm({
      name,
      lastname,
      ci,
      email,
      password,
      confirmPassword,
    });
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        lastname: lastname.trim(),
        ci: ci.trim(),
        email: email.trim(),
        password,
      });
      Alert.alert('Cuenta creada', 'Ya puedes iniciar sesión con tu cuenta.');
      navigation.navigate('Login');
    } catch (error) {
      const fields =
        error && typeof error === 'object'
          ? (error as { fields?: unknown }).fields
          : undefined;
      const fieldErrors = toFieldErrors(fields);
      if (hasErrors(fieldErrors)) {
        setErrors(fieldErrors);
      }
      setSubmitError(
        getErrorMessage(error, 'No pudimos crear tu cuenta. Intenta de nuevo.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          Crear cuenta
        </Text>
        <Text style={styles.subtitle}>
          Completa tus datos para registrarte en la Línea de Quejas.
        </Text>
      </View>

      <View style={[styles.card, elevations.card]}>
        <Input
          label="Nombre"
          value={name}
          onChangeText={setName}
          textContentType="givenName"
          accessibilityLabel="Nombre"
          error={errors.name}
        />
        <Input
          label="Apellido"
          value={lastname}
          onChangeText={setLastname}
          textContentType="familyName"
          accessibilityLabel="Apellido"
          error={errors.lastname}
        />
        <Input
          label="Cédula"
          value={ci}
          onChangeText={setCi}
          keyboardType="number-pad"
          maxLength={10}
          accessibilityLabel="Cédula"
          error={errors.ci}
        />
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
        <Input
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          accessibilityLabel="Contraseña"
          helper="Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo."
          error={errors.password}
        />
        <Input
          label="Confirmar contraseña"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          accessibilityLabel="Confirmar contraseña"
          error={errors.confirmPassword}
        />

        {submitError ? (
          <InlineMessage
            tone="error"
            message={submitError}
            style={styles.submitError}
          />
        ) : null}

        <Button
          title="Registrarme"
          accessibilityLabel="Registrarme"
          onPress={handleRegister}
          loading={isSubmitting}
          disabled={isSubmitting}
        />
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
  });

export default RegisterScreen;
