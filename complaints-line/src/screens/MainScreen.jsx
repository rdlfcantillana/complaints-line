import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { colors, fontSize, fontWeight, spacing } from '../theme';

const MainScreen = ({ navigation }) => {
  return (
    <Screen style={styles.screen}>
      <View style={styles.content}>
        <View style={styles.brand}>
          <Text style={styles.title}>Línea de Quejas</Text>
          <Text style={styles.subtitle}>
            Reporta y da seguimiento a las quejas de tu comunidad.
          </Text>
        </View>
        <View style={styles.actions}>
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
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  brand: {
    marginBottom: spacing.xl,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.regular,
    textAlign: 'center',
  },
  actions: {
    marginTop: spacing.lg,
  },
  button: {
    marginBottom: spacing.md,
  },
});

export default MainScreen;
