import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login as apiLogin, logout as apiLogout, refresh as apiRefresh } from '../api/auth';
import { configureAuth } from '../api/client';
import {
  connectRealtime,
  disconnectRealtime,
  setRealtimeAuthErrorHandler,
} from '../api/realtime';
import { ApiError } from '../lib/apiError';

const QL_REFRESH_KEY = 'ql_refresh_token';
const QL_USER_KEY = 'ql_user';
// Claves legadas de versiones anteriores; se limpian al caducar o cerrar sesión.
const LEGACY_KEYS = ['access_' + 'token', 'current' + 'Route', 'current' + 'Tab'];

export const AuthContext = createContext(null);

function serializeUser(user) {
  if (!user) return null;
  return JSON.stringify(user);
}

function parseUser(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const accessTokenRef = useRef(null);
  const refreshTokenRef = useRef(null);
  const userRef = useRef(null);
  const mountedRef = useRef(true);
  const authRefreshInFlightRef = useRef(false);

  const setUserSafe = useCallback((nextUser) => {
    userRef.current = nextUser;
    if (mountedRef.current) setUser(nextUser);
  }, []);

  const setAccessTokenSafe = useCallback((nextToken) => {
    accessTokenRef.current = nextToken;
    if (mountedRef.current) setAccessToken(nextToken);
  }, []);

  const clearSession = useCallback(
    async ({ clearLegacy = false } = {}) => {
      accessTokenRef.current = null;
      refreshTokenRef.current = null;
      userRef.current = null;
      disconnectRealtime();
      if (mountedRef.current) {
        setAccessToken(null);
        setUser(null);
      }

      const keys = [QL_REFRESH_KEY, QL_USER_KEY];
      if (clearLegacy) keys.push(...LEGACY_KEYS);
      try {
        await AsyncStorage.multiRemove(keys);
      } catch (error) {
        // Sin token no hay nada que proteger si falla el almacenamiento.
      }
    },
    [],
  );

  const applySession = useCallback(
    async ({
      accessToken: nextAccessToken,
      refreshToken: nextRefreshToken,
      user: nextUser,
    } = {}) => {
      if (nextAccessToken) {
        setAccessTokenSafe(nextAccessToken);
        connectRealtime(nextAccessToken);
      }
      if (nextRefreshToken) refreshTokenRef.current = nextRefreshToken;

      let resolvedUser = nextUser;
      if (!resolvedUser) {
        try {
          resolvedUser = parseUser(await AsyncStorage.getItem(QL_USER_KEY));
        } catch (error) {
          resolvedUser = userRef.current;
        }
      }
      if (nextUser) setUserSafe(nextUser);

      const entries = [];
      if (nextRefreshToken) entries.push([QL_REFRESH_KEY, nextRefreshToken]);
      if (resolvedUser) entries.push([QL_USER_KEY, serializeUser(resolvedUser)]);
      if (entries.length > 0) {
        await AsyncStorage.multiSet(entries);
      }
    },
    [setAccessTokenSafe, setUserSafe],
  );

  const refresh = useCallback(async () => {
    let refreshToken = refreshTokenRef.current;
    if (!refreshToken) {
      try {
        refreshToken = await AsyncStorage.getItem(QL_REFRESH_KEY);
      } catch (error) {
        refreshToken = null;
      }
    }

    if (!refreshToken) {
      await clearSession({ clearLegacy: true });
      return false;
    }

    refreshTokenRef.current = refreshToken;

    try {
      const data = await apiRefresh(refreshToken);
      if (!data || !data.accessToken) {
        throw new ApiError('Respuesta de refresh inválida', {
          status: 0,
          code: 'INVALID_SESSION',
        });
      }

      if (!data.user || data.user.role !== 'CIUDADANO') {
        if (data.refreshToken || refreshToken) {
          try {
            await apiLogout(data.refreshToken || refreshToken);
          } catch (error) {
            // La sesión del backend puede quedar vigente hasta expirar.
          }
        }
        await clearSession({ clearLegacy: true });
        return false;
      }

      await applySession({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken ?? refreshToken,
        user: data.user ?? null,
      });
      return true;
    } catch (error) {
      await clearSession({ clearLegacy: true });
      return false;
    }
  }, [applySession, clearSession]);

  const handleRealtimeAuthError = useCallback(async () => {
    if (authRefreshInFlightRef.current) return false;
    authRefreshInFlightRef.current = true;
    try {
      return await refresh();
    } finally {
      authRefreshInFlightRef.current = false;
    }
  }, [refresh]);

  const restore = useCallback(async () => {
    let storedRefreshToken = null;
    try {
      storedRefreshToken = await AsyncStorage.getItem(QL_REFRESH_KEY);
    } catch (error) {
      storedRefreshToken = null;
    }

    if (!storedRefreshToken) {
      if (mountedRef.current) setIsLoading(false);
      return;
    }

    refreshTokenRef.current = storedRefreshToken;
    try {
      await refresh();
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [refresh]);

  const login = useCallback(
    async ({ identifier, password }) => {
      const data = await apiLogin({ identifier, password });
      const loggedUser = data && data.user;
      const loggedRefreshToken = data && data.refreshToken;

      if (!loggedUser || loggedUser.role !== 'CIUDADANO') {
        if (loggedRefreshToken) {
          try {
            await apiLogout(loggedRefreshToken);
          } catch (error) {
            // La sesión del backend puede quedar vigente hasta expirar.
          }
        }
        throw new ApiError('Esta app es para ciudadanos', {
          status: 403,
          code: 'FORBIDDEN',
        });
      }

      if (!data.accessToken) {
        throw new ApiError('Respuesta de inicio de sesión inválida', {
          status: 0,
          code: 'INVALID_SESSION',
        });
      }

      refreshTokenRef.current = loggedRefreshToken || null;
      setAccessTokenSafe(data.accessToken);
      connectRealtime(data.accessToken);
      setUserSafe(loggedUser);

      const entries = [[QL_USER_KEY, serializeUser(loggedUser)]];
      if (loggedRefreshToken) entries.push([QL_REFRESH_KEY, loggedRefreshToken]);
      await AsyncStorage.multiSet(entries);
    },
    [setAccessTokenSafe, setUserSafe],
  );

  const logout = useCallback(async () => {
    const refreshToken = refreshTokenRef.current;
    try {
      if (refreshToken) {
        await apiLogout(refreshToken);
      }
    } catch (error) {
      if (typeof __DEV__ !== 'undefined' && __DEV__) {
        console.warn('No se pudo cerrar la sesión en el servidor.');
      }
    } finally {
      await clearSession({ clearLegacy: true });
    }
  }, [clearSession]);

  const updateUser = useCallback(
    async (partialUser) => {
      const nextUser = { ...(userRef.current || {}), ...(partialUser || {}) };
      setUserSafe(nextUser);
      try {
        await AsyncStorage.setItem(QL_USER_KEY, serializeUser(nextUser));
      } catch (error) {
        // El estado en memoria sigue vigente aunque falle el almacenamiento.
      }
    },
    [setUserSafe],
  );

  useEffect(() => {
    mountedRef.current = true;

    configureAuth({
      getAccessToken: () => accessTokenRef.current,
      getRefreshToken: () => refreshTokenRef.current || AsyncStorage.getItem(QL_REFRESH_KEY),
      onTokensRefreshed: async ({ accessToken, refreshToken, user: refreshedUser }) => {
        await applySession({
          accessToken,
          refreshToken,
          user: refreshedUser || null,
        });
      },
      onSessionExpired: async () => {
        await clearSession({ clearLegacy: true });
      },
    });

    setRealtimeAuthErrorHandler(handleRealtimeAuthError);
    restore();

    return () => {
      mountedRef.current = false;
      setRealtimeAuthErrorHandler(null);
    };
  }, [applySession, clearSession, handleRealtimeAuthError, restore]);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        login,
        logout,
        refresh,
        restore,
        updateUser,
        applySession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
