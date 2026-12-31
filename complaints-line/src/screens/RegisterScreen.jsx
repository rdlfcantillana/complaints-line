import React, { useState } from 'react';
import { Alert, Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import ErrorText from '../components/ErrorText';
import { register } from '../api/auth';
import { toFieldErrors } from '../lib/apiError';
import { validateRegisterForm, hasErrors } from '../lib/validation';
import { colors, fontSize, fontWeight, spacing } from '../theme';

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [lastname, setLastname] = useState('');
  const [ci, setCi] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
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
      const fieldErrors = toFieldErrors(error && error.fields);
      if (hasErrors(fieldErrors)) {
        setErrors(fieldErrors);
      }
      setSubmitError(
        error && error.message
          ? error.message
          : 'No pudimos crear tu cuenta. Intenta de nuevo.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>Crear cuenta</Text>
      <Text style={styles.subtitle}>
        Completa tus datos para registrarte en la Línea de Quejas.
      </Text>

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

      {submitError ? <ErrorText message={submitError} style={styles.error} /> : null}

      <Button
        title="Registrarme"
        accessibilityLabel="Registrarme"
        onPress={handleRegister}
        loading={isSubmitting}
        disabled={isSubmitting}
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
  error: {
    marginBottom: spacing.md,
  },
});

export default RegisterScreen;
