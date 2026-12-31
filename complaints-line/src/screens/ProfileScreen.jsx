import React, { useEffect, useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import ErrorText from '../components/ErrorText';
import { ErrorState, LoadingState } from '../components/ScreenState';
import { changePassword, me, updateMe } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { toFieldErrors } from '../lib/apiError';
import {
  hasErrors,
  validateChangePasswordForm,
  validateProfileForm,
} from '../lib/validation';
import { colors, fontSize, fontWeight, spacing } from '../theme';

const PASSWORD_HELPER =
  'Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo.';

const ProfileScreen = () => {
  const { logout, updateUser, user, applySession } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [lastname, setLastname] = useState(user?.lastname ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [initialProfile, setInitialProfile] = useState({
    name: user?.name ?? '',
    lastname: user?.lastname ?? '',
    email: user?.email ?? '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [profileErrors, setProfileErrors] = useState({});
  const [profileSubmitError, setProfileSubmitError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSubmitError, setPasswordSubmitError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const loadProfile = async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const profile = await me();
      const nextName = profile?.name ?? '';
      const nextLastname = profile?.lastname ?? '';
      const nextEmail = profile?.email ?? '';
      setName(nextName);
      setLastname(nextLastname);
      setEmail(nextEmail);
      setInitialProfile({
        name: nextName,
        lastname: nextLastname,
        email: nextEmail,
      });
    } catch (error) {
      setLoadError(
        error && error.message
          ? error.message
          : 'No pudimos cargar tu perfil.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveProfile = async () => {
    setProfileSubmitError('');
    setProfileSuccess('');

    const nextErrors = validateProfileForm({ name, lastname, email });
    if (hasErrors(nextErrors)) {
      setProfileErrors(nextErrors);
      return;
    }

    setProfileErrors({});

    const values = {
      name: name.trim(),
      lastname: lastname.trim(),
      email: email.trim(),
    };
    const payload = {};
    for (const key of ['name', 'lastname', 'email']) {
      const previous = typeof initialProfile[key] === 'string'
        ? initialProfile[key].trim()
        : '';
      if (values[key] && values[key] !== previous) {
        payload[key] = values[key];
      }
    }

    if (Object.keys(payload).length === 0) {
      setProfileSuccess('No hay cambios para guardar.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const updatedUser = await updateMe(payload);
      await updateUser(updatedUser);
      const savedName = updatedUser?.name ?? values.name;
      const savedLastname = updatedUser?.lastname ?? values.lastname;
      const savedEmail = updatedUser?.email ?? values.email;
      setName(savedName);
      setLastname(savedLastname);
      setEmail(savedEmail);
      setInitialProfile({
        name: savedName,
        lastname: savedLastname,
        email: savedEmail,
      });
      setProfileSuccess('Perfil actualizado.');
    } catch (error) {
      const fieldErrors = toFieldErrors(error && error.fields);
      if (hasErrors(fieldErrors)) {
        setProfileErrors(fieldErrors);
      }
      setProfileSubmitError(
        error && error.message
          ? error.message
          : 'No pudimos actualizar tu perfil. Intenta de nuevo.',
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordSubmitError('');
    setPasswordSuccess('');

    const nextErrors = validateChangePasswordForm({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (hasErrors(nextErrors)) {
      setPasswordErrors(nextErrors);
      return;
    }

    setPasswordErrors({});
    setIsChangingPassword(true);
    try {
      const session = await changePassword({ currentPassword, newPassword });
      await applySession(session || {});
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess('Contraseña actualizada.');
    } catch (error) {
      const fieldErrors = toFieldErrors(error && error.fields);
      if (hasErrors(fieldErrors)) {
        setPasswordErrors(fieldErrors);
      }
      setPasswordSubmitError(
        error && error.message
          ? error.message
          : 'No pudimos actualizar la contraseña. Intenta de nuevo.',
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      // La sesión local se limpia igualmente en el contexto.
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (isLoading) {
    return (
      <Screen scroll>
        <LoadingState message="Cargando perfil…" />
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen scroll>
        <ErrorState message={loadError} onRetry={loadProfile} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={styles.title}>Perfil</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Datos personales</Text>
        <Input
          label="Nombre"
          value={name}
          onChangeText={setName}
          textContentType="givenName"
          accessibilityLabel="Nombre"
          error={profileErrors.name}
        />
        <Input
          label="Apellido"
          value={lastname}
          onChangeText={setLastname}
          textContentType="familyName"
          accessibilityLabel="Apellido"
          error={profileErrors.lastname}
        />
        <Input
          label="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          textContentType="emailAddress"
          accessibilityLabel="Correo electrónico"
          error={profileErrors.email}
        />

        {profileSubmitError ? (
          <ErrorText message={profileSubmitError} style={styles.error} />
        ) : null}
        {profileSuccess ? (
          <Text style={styles.success} accessibilityLiveRegion="polite">
            {profileSuccess}
          </Text>
        ) : null}

        <Button
          title="Guardar cambios"
          accessibilityLabel="Guardar cambios"
          onPress={handleSaveProfile}
          loading={isSavingProfile}
          disabled={isSavingProfile}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cambiar contraseña</Text>
        <Input
          label="Contraseña actual"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry
          textContentType="password"
          autoCapitalize="none"
          accessibilityLabel="Contraseña actual"
          error={passwordErrors.currentPassword}
        />
        <Input
          label="Nueva contraseña"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          textContentType="newPassword"
          autoCapitalize="none"
          accessibilityLabel="Nueva contraseña"
          helper={PASSWORD_HELPER}
          error={passwordErrors.newPassword}
        />
        <Input
          label="Confirmar nueva contraseña"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          autoCapitalize="none"
          accessibilityLabel="Confirmar nueva contraseña"
          error={passwordErrors.confirmPassword}
        />

        {passwordSubmitError ? (
          <ErrorText message={passwordSubmitError} style={styles.error} />
        ) : null}
        {passwordSuccess ? (
          <Text style={styles.success} accessibilityLiveRegion="polite">
            {passwordSuccess}
          </Text>
        ) : null}

        <Button
          title="Actualizar contraseña"
          accessibilityLabel="Actualizar contraseña"
          onPress={handleChangePassword}
          loading={isChangingPassword}
          disabled={isChangingPassword}
        />
      </View>

      <View style={styles.section}>
        <Button
          title="Cerrar sesión"
          accessibilityLabel="Cerrar sesión"
          variant="danger"
          onPress={handleLogout}
          loading={isLoggingOut}
          disabled={isLoggingOut}
        />
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.md,
  },
  error: {
    marginBottom: spacing.md,
  },
  success: {
    color: colors.success,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    marginBottom: spacing.md,
  },
});

export default ProfileScreen;
