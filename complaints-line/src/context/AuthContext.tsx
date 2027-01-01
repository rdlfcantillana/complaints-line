import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  login as apiLogin,
  logout as apiLogout,
  refresh as apiRefresh,
} from '../api/auth';
import { configureAuth } from '../api/client';
import {
  connectRealtime,
  disconnectRealtime,
  setRealtimeAuthErrorHandler,
} from '../api/realtime';
import { ApiError } from '../lib/apiError';
import type { SessionUpdate, User } from '../types';

const QL_REFRESH_KEY = 'ql_refresh_token';
const QL_USER_KEY = 'ql_user';
// Claves legadas de versiones anteriores; se limpian al caducar o cerrar sesión.
const LEGACY_KEYS = ['access_' + 'token', 'current' + 'Route', 'current' + 'Tab'];

export interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  login: (input: { identifier: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<boolean>;
  restore: () => Promise<void>;
  updateUser: (partialUser?: Partial<User> | null) => Promise<void>;
  applySession: (session?: SessionUpdate) => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

function serializeUser(user: User | null): string {
  if (!user) return '';
  return JSON.stringify(user);
}

function parseUser(raw: string | null): User | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch (error) {
    return null;
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const accessTokenRef = useRef<string | null>(null);
  const refreshTokenRef = useRef<string | null>(null);
  const userRef = useRef<User | null>(null);
  const mountedRef = useRef(true);
  const authRefreshInFlightRef = useRef(false);

  const setUserSafe = useCallback((nextUser: User | null) => {
    userRef.current = nextUser;
    if (mountedRef.current) setUser(nextUser);
  }, []);

  const setAccessTokenSafe = useCallback((nextToken: string | null) => {
    accessTokenRef.current = nextToken;
    if (mountedRef.current) setAccessToken(nextToken);
  }, []);

  const clearSession = useCallback(
    async ({ clearLegacy = false }: { clearLegacy?: boolean } = {}) => {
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
    }: SessionUpdate = {}) => {
      if (nextAccessToken) {
        setAccessTokenSafe(nextAccessToken);
        connectRealtime(nextAccessToken);
      }
      if (nextRefreshToken) refreshTokenRef.current = nextRefreshToken;

      let resolvedUser: User | null | undefined = nextUser;
      if (!resolvedUser) {
        try {
          resolvedUser = parseUser(await AsyncStorage.getItem(QL_USER_KEY));
        } catch (error) {
          resolvedUser = userRef.current;
        }
      }
      if (nextUser) setUserSafe(nextUser);

      const entries: [string, string][] = [];
      if (nextRefreshToken) entries.push([QL_REFRESH_KEY, nextRefreshToken]);
      if (resolvedUser) entries.push([QL_USER_KEY, serializeUser(resolvedUser)]);
      if (entries.length > 0) {
        await AsyncStorage.multiSet(entries);
      }
    },
    [setAccessTokenSafe, setUserSafe],
  );

  const refresh = useCallback(async (): Promise<boolean> => {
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

  const handleRealtimeAuthError = useCallback(async (): Promise<boolean> => {
    if (authRefreshInFlightRef.current) return false;
    authRefreshInFlightRef.current = true;
    try {
      return await refresh();
    } finally {
      authRefreshInFlightRef.current = false;
    }
  }, [refresh]);

  const restore = useCallback(async (): Promise<void> => {
    let storedRefreshToken: string | null = null;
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
    async ({ identifier, password }: { identifier: string; password: string }) => {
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

      const entries: [string, string][] = [
        [QL_USER_KEY, serializeUser(loggedUser)],
      ];
      if (loggedRefreshToken) entries.push([QL_REFRESH_KEY, loggedRefreshToken]);
      await AsyncStorage.multiSet(entries);
    },
    [setAccessTokenSafe, setUserSafe],
  );

  const logout = useCallback(async (): Promise<void> => {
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
    async (partialUser?: Partial<User> | null) => {
      const nextUser: User = { ...(userRef.current || {}), ...(partialUser || {}) } as User;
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
      getRefreshToken: () =>
        refreshTokenRef.current || AsyncStorage.getItem(QL_REFRESH_KEY),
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

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
