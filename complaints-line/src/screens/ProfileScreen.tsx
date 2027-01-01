import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Input from '../components/Input';
import Button from '../components/Button';
import InlineMessage from '../components/InlineMessage';
import { ErrorState, LoadingState } from '../components/ScreenState';
import { changePassword, me, updateMe } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toFieldErrors } from '../lib/apiError';
import { getErrorMessage } from '../lib/errors';
import {
  hasErrors,
  validateChangePasswordForm,
  validateProfileForm,
  type FormErrors,
} from '../lib/validation';
import {
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  radius,
  spacing,
  type Palette,
} from '../theme';
import type { User } from '../types';

const PASSWORD_HELPER =
  'Mínimo 8 caracteres, con mayúscula, minúscula, número y símbolo.';

type ProfileField = 'name' | 'lastname' | 'email';

interface ProfileValues {
  name: string;
  lastname: string;
  email: string;
}

function extractFields(error: unknown): unknown {
  return error && typeof error === 'object'
    ? (error as { fields?: unknown }).fields
    : undefined;
}

const ProfileScreen = () => {
  const { logout, updateUser, user, applySession } = useAuth();
  const { colors, elevations } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [name, setName] = useState(user?.name ?? '');
  const [lastname, setLastname] = useState(user?.lastname ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [initialProfile, setInitialProfile] = useState<ProfileValues>({
    name: user?.name ?? '',
    lastname: user?.lastname ?? '',
    email: user?.email ?? '',
  });

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [profileErrors, setProfileErrors] = useState<FormErrors>({});
  const [profileSubmitError, setProfileSubmitError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<FormErrors>({});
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
      setLoadError(getErrorMessage(error, 'No pudimos cargar tu perfil.'));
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

    const values: ProfileValues = {
      name: name.trim(),
      lastname: lastname.trim(),
      email: email.trim(),
    };
    const payload: Partial<Pick<User, ProfileField>> = {};
    for (const key of ['name', 'lastname', 'email'] as const) {
      const previous =
        typeof initialProfile[key] === 'string'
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
      const fieldErrors = toFieldErrors(extractFields(error));
      if (hasErrors(fieldErrors)) {
        setProfileErrors(fieldErrors);
      }
      setProfileSubmitError(
        getErrorMessage(
          error,
          'No pudimos actualizar tu perfil. Intenta de nuevo.',
        ),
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
      const fieldErrors = toFieldErrors(extractFields(error));
      if (hasErrors(fieldErrors)) {
        setPasswordErrors(fieldErrors);
      }
      setPasswordSubmitError(
        getErrorMessage(
          error,
          'No pudimos actualizar la contraseña. Intenta de nuevo.',
        ),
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
      <Screen>
        <LoadingState message="Cargando perfil…" />
      </Screen>
    );
  }

  if (loadError) {
    return (
      <Screen>
        <ErrorState message={loadError} onRetry={loadProfile} />
      </Screen>
    );
  }

  const initials =
    `${(name || '').trim().charAt(0)}${(lastname || '').trim().charAt(0)}`.toUpperCase() ||
    'C';
  const displayName =
    `${(name || '').trim()} ${(lastname || '').trim()}`.trim() || 'Tu cuenta';
  const displayEmail = (email || '').trim() || 'Sin correo';

  return (
    <Screen scroll>
      <Text style={styles.title} accessibilityRole="header">
        Perfil
      </Text>

      <View style={[styles.identityCard, elevations.card]}>
        <View style={styles.avatar} accessibilityElementsHidden importantForAccessibility="no">
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.identityText}>
          <Text style={styles.identityName}>{displayName}</Text>
          <Text style={styles.identityEmail}>{displayEmail}</Text>
        </View>
      </View>

      <View style={[styles.section, elevations.card]}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Datos personales
        </Text>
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
          <InlineMessage tone="error" message={profileSubmitError} style={styles.message} />
        ) : null}
        {profileSuccess ? (
          <InlineMessage tone="success" message={profileSuccess} style={styles.message} />
        ) : null}

        <Button
          title="Guardar cambios"
          accessibilityLabel="Guardar cambios"
          onPress={handleSaveProfile}
          loading={isSavingProfile}
          disabled={isSavingProfile}
        />
      </View>

      <View style={[styles.section, elevations.card]}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Cambiar contraseña
        </Text>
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
          <InlineMessage tone="error" message={passwordSubmitError} style={styles.message} />
        ) : null}
        {passwordSuccess ? (
          <InlineMessage tone="success" message={passwordSuccess} style={styles.message} />
        ) : null}

        <Button
          title="Actualizar contraseña"
          accessibilityLabel="Actualizar contraseña"
          onPress={handleChangePassword}
          loading={isChangingPassword}
          disabled={isChangingPassword}
        />
      </View>

      <Button
        title="Cerrar sesión"
        accessibilityLabel="Cerrar sesión"
        variant="danger"
        icon="log-out-outline"
        onPress={handleLogout}
        loading={isLoggingOut}
        disabled={isLoggingOut}
        style={styles.logout}
      />
    </Screen>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    title: {
      color: colors.textPrimary,
      fontSize: fontSize.xxl,
      lineHeight: lineHeight.xxl,
      fontWeight: fontWeight.heavy,
      letterSpacing: letterSpacing.title,
      marginBottom: spacing.lg,
    },
    identityCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: spacing.md,
    },
    avatarText: {
      color: colors.primary,
      fontSize: fontSize.xl,
      fontWeight: fontWeight.heavy,
    },
    identityText: {
      flex: 1,
    },
    identityName: {
      color: colors.textPrimary,
      fontSize: fontSize.lg,
      lineHeight: lineHeight.lg,
      fontWeight: fontWeight.bold,
      letterSpacing: letterSpacing.title,
    },
    identityEmail: {
      color: colors.textSecondary,
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      marginTop: spacing.xs - 2,
    },
    section: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: fontSize.lg,
      lineHeight: lineHeight.lg,
      fontWeight: fontWeight.bold,
      letterSpacing: letterSpacing.title,
      marginBottom: spacing.lg,
    },
    message: {
      marginBottom: spacing.lg,
    },
    logout: {
      marginBottom: spacing.md,
    },
  });

export default ProfileScreen;
