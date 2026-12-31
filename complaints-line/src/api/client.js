import axios from 'axios';
import { ApiError, normalizeApiError, unwrapEnvelope } from '../lib/apiError.js';

const FALLBACK_API_BASE_URL =
  'https://backend-quejas-production.up.railway.app/api/v1';

if (!process.env.EXPO_PUBLIC_API_URL && typeof __DEV__ !== 'undefined' && __DEV__) {
  console.warn(
    'EXPO_PUBLIC_API_URL no está definida; se usa la URL de producción.',
  );
}

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || FALLBACK_API_BASE_URL;

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

const PUBLIC_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/forgot-password',
];

let getAccessToken = async () => null;
let getRefreshToken = async () => null;
let onTokensRefreshed = () => {};
let onSessionExpired = () => {};

export function configureAuth(hooks = {}) {
  getAccessToken =
    typeof hooks.getAccessToken === 'function' ? hooks.getAccessToken : async () => null;
  getRefreshToken =
    typeof hooks.getRefreshToken === 'function' ? hooks.getRefreshToken : async () => null;
  onTokensRefreshed =
    typeof hooks.onTokensRefreshed === 'function' ? hooks.onTokensRefreshed : () => {};
  onSessionExpired =
    typeof hooks.onSessionExpired === 'function' ? hooks.onSessionExpired : () => {};
}

function isPublicPath(url) {
  if (typeof url !== 'string') return false;
  const path = url.split('?')[0];
  return PUBLIC_PATHS.includes(path);
}

api.interceptors.request.use(
  async (config) => {
    if (config._skipAuth === true) return config;

    const token = await getAccessToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = 'Bearer ' + token;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error)),
);

let refreshPromise = null;

async function performRefresh(refreshToken) {
  try {
    const response = await axios.post(
      API_BASE_URL + '/auth/refresh',
      { refreshToken },
      { headers: { 'Content-Type': 'application/json' } },
    );
    const { data } = unwrapEnvelope(response.data);
    if (!data || !data.accessToken) {
      throw new Error('Respuesta de refresh inválida');
    }

    await onTokensRefreshed({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? refreshToken,
      user: data.user ?? null,
    });

    return data.accessToken;
  } catch (refreshError) {
    const refreshStatus =
      refreshError && refreshError.response
        ? refreshError.response.status
        : 0;

    if (refreshStatus === 401 || refreshStatus === 403) {
      onSessionExpired();
      throw new ApiError('Tu sesión expiró. Inicia sesión nuevamente.', {
        status: 401,
        code: 'SESSION_EXPIRED',
      });
    }

    throw normalizeApiError(refreshError);
  }
}

function refreshTokens(refreshToken) {
  if (!refreshPromise) {
    refreshPromise = performRefresh(refreshToken).finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error && error.config;
    const status = error && error.response ? error.response.status : 0;
    const isRetriable401 =
      status === 401 &&
      original &&
      !original._retried &&
      !isPublicPath(original.url) &&
      original._skipAuth !== true;

    if (!isRetriable401) {
      throw normalizeApiError(error);
    }

    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      throw normalizeApiError(error);
    }

    const accessToken = await refreshTokens(refreshToken);
    original._retried = true;
    original.headers = original.headers || {};
    original.headers.Authorization = 'Bearer ' + accessToken;
    return api(original);
  },
);
