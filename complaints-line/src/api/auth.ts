import { api } from './client.ts';
import { unwrapEnvelope } from '../lib/apiError.ts';
import type { AuthPayload, User } from '../types';

export async function login({
  identifier,
  password,
}: {
  identifier: string;
  password: string;
}): Promise<AuthPayload | null> {
  const response = await api.post('/auth/login', {
    identifier,
    password,
    client: 'app',
  });
  return unwrapEnvelope<AuthPayload>(response.data).data;
}

export async function register({
  name,
  lastname,
  ci,
  email,
  password,
}: {
  name: string;
  lastname: string;
  ci: string;
  email: string;
  password: string;
}): Promise<User | null> {
  const response = await api.post('/auth/register', {
    name,
    lastname,
    ci,
    email,
    password,
  });
  return unwrapEnvelope<User>(response.data).data;
}

export async function refresh(refreshToken: string): Promise<AuthPayload | null> {
  const response = await api.post('/auth/refresh', { refreshToken });
  return unwrapEnvelope<AuthPayload>(response.data).data;
}

export async function logout(refreshToken: string): Promise<void> {
  await api.post('/auth/logout', { refreshToken });
}

export async function me(): Promise<User | null> {
  const response = await api.get('/auth/me');
  return unwrapEnvelope<User>(response.data).data;
}

export async function updateMe(
  payload: Partial<Pick<User, 'name' | 'lastname' | 'email'>> = {},
): Promise<User | null> {
  const body: Partial<Pick<User, 'name' | 'lastname' | 'email'>> = {};
  for (const key of ['name', 'lastname', 'email'] as const) {
    const value = payload[key];
    if (value === undefined || value === null) continue;
    const trimmed = typeof value === 'string' ? value.trim() : value;
    if (trimmed === '') continue;
    body[key] = trimmed;
  }

  const response = await api.patch('/auth/me', body);
  return unwrapEnvelope<User>(response.data).data;
}

export async function changePassword({
  currentPassword,
  newPassword,
}: {
  currentPassword: string;
  newPassword: string;
}): Promise<AuthPayload | null> {
  const response = await api.patch('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return unwrapEnvelope<AuthPayload>(response.data).data;
}

export async function forgotPassword(email: string): Promise<void> {
  await api.post('/auth/forgot-password', { email });
}
