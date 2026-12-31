import { api } from './client.js';
import { unwrapEnvelope } from '../lib/apiError.js';

export async function login({ identifier, password }) {
  const response = await api.post('/auth/login', {
    identifier,
    password,
    client: 'app',
  });
  return unwrapEnvelope(response.data).data;
}

export async function register({ name, lastname, ci, email, password }) {
  const response = await api.post('/auth/register', {
    name,
    lastname,
    ci,
    email,
    password,
  });
  return unwrapEnvelope(response.data).data;
}

export async function refresh(refreshToken) {
  const response = await api.post('/auth/refresh', { refreshToken });
  return unwrapEnvelope(response.data).data;
}

export async function logout(refreshToken) {
  await api.post('/auth/logout', { refreshToken });
}

export async function me() {
  const response = await api.get('/auth/me');
  return unwrapEnvelope(response.data).data;
}

export async function updateMe(payload = {}) {
  const body = {};
  for (const key of ['name', 'lastname', 'email']) {
    const value = payload[key];
    if (value === undefined || value === null) continue;
    const trimmed = typeof value === 'string' ? value.trim() : value;
    if (trimmed === '') continue;
    body[key] = trimmed;
  }

  const response = await api.patch('/auth/me', body);
  return unwrapEnvelope(response.data).data;
}

export async function changePassword({ currentPassword, newPassword }) {
  const response = await api.patch('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return unwrapEnvelope(response.data).data;
}

export async function forgotPassword(email) {
  await api.post('/auth/forgot-password', { email });
}
