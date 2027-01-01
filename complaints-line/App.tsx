import React, { useEffect, useMemo } from 'react';
import { Platform } from 'react-native';
import { NavigationContainer, type Theme } from '@react-navigation/native';
import {
  createStackNavigator,
  type StackNavigationOptions,
} from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import MainScreen from './src/screens/MainScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeTabs from './src/screens/HomeTabs';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import Screen from './src/components/Screen';
import { LoadingState } from './src/components/ScreenState';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { fontWeight } from './src/theme';
import type { RootStackParamList } from './src/navigation/types';

const Stack = createStackNavigator<RootStackParamList>();

// Solo web: afina superficies que RN Web deja por defecto (anillo de foco,
// seleccion de texto, cursor de escritura y barra de desplazamiento) con la
// paleta activa. En iOS/Android los controles nativos ya siguen el tema.
function WebBrowserStyles() {
  const { colors } = useTheme();

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const style = document.createElement('style');
    style.setAttribute('data-lq-browser-styles', 'true');
    style.textContent = `
      :focus-visible { outline: 3px solid ${colors.primary}; outline-offset: 2px; }
      ::selection { background-color: ${colors.primarySoft}; color: ${colors.textPrimary}; }
      input, textarea { caret-color: ${colors.primary}; }
      ::-webkit-scrollbar { width: 10px; height: 10px; }
      ::-webkit-scrollbar-thumb { background-color: ${colors.borderStrong}; border-radius: 999px; border: 2px solid ${colors.background}; }
      ::-webkit-scrollbar-track { background-color: transparent; }
    `;
    document.head.appendChild(style);
    return () => {
      if (style.parentNode) style.parentNode.removeChild(style);
    };
  }, [colors]);

  return null;
}

function AppNavigator() {
  const { accessToken, isLoading } = useAuth();
  const { colors, isDark } = useTheme();

  const navigationTheme = useMemo<Theme>(
    () => ({
      dark: isDark,
      colors: {
        primary: colors.primary,
        background: colors.background,
        card: colors.background,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.accent,
      },
    }),
    [colors, isDark],
  );

  const stackOptions = useMemo<StackNavigationOptions>(
    () => ({
      headerStyle: {
        backgroundColor: colors.background,
        shadowColor: 'transparent',
        elevation: 0,
      },
      headerTintColor: colors.textPrimary,
      headerTitleStyle: {
        fontWeight: fontWeight.bold,
        color: colors.textPrimary,
      },
      headerShadowVisible: false,
      headerBackTitleVisible: false,
      headerBackAccessibilityLabel: 'Volver',
      cardStyle: { backgroundColor: colors.background },
    }),
    [colors],
  );

  return (
    <>
      <WebBrowserStyles />
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer theme={navigationTheme}>
        {isLoading ? (
          <Screen>
            <LoadingState message="Cargando sesión…" />
          </Screen>
        ) : (
          <Stack.Navigator screenOptions={stackOptions}>
            {accessToken ? (
              <Stack.Screen
                name="HomeTabs"
                component={HomeTabs}
                options={{ headerShown: false }}
              />
            ) : (
              <>
                <Stack.Screen
                  name="Main"
                  component={MainScreen}
                  options={{ headerShown: false }}
                />
                <Stack.Screen
                  name="Login"
                  component={LoginScreen}
                  options={{ headerTitle: '', title: 'Iniciar sesión' }}
                />
                <Stack.Screen
                  name="Register"
                  component={RegisterScreen}
                  options={{ headerTitle: '', title: 'Crear cuenta' }}
                />
                <Stack.Screen
                  name="ForgotPassword"
                  component={ForgotPasswordScreen}
                  options={{ headerTitle: '', title: 'Recuperar contraseña' }}
                />
              </>
            )}
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
