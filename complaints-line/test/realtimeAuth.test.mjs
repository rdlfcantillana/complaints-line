import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTH_SOCKET_RETRY_INTERVAL_MS,
  isAuthSocketError,
  shouldRefreshSocket,
} from '../src/lib/realtimeAuth.js';

test('isAuthSocketError reconoce UNAUTHORIZED', () => {
  assert.equal(isAuthSocketError('UNAUTHORIZED'), true);
  assert.equal(isAuthSocketError('unauthorized'), true);
});

test('isAuthSocketError reconoce mensajes de token inválido o expirado', () => {
  assert.equal(isAuthSocketError('token'), true);
  assert.equal(isAuthSocketError('token inválido o expirado'), true);
  assert.equal(isAuthSocketError('Token ausente'), true);
});

test('isAuthSocketError rechaza errores que no son de autenticación', () => {
  assert.equal(isAuthSocketError('Network Error'), false);
  assert.equal(isAuthSocketError('timeout'), false);
  assert.equal(isAuthSocketError('xhr poll error'), false);
  assert.equal(isAuthSocketError(''), false);
  assert.equal(isAuthSocketError(null), false);
  assert.equal(isAuthSocketError(undefined), false);
});

test('shouldRefreshSocket ignora errores que no son de autenticación', () => {
  assert.equal(shouldRefreshSocket('Network Error', 0, 1000), false);
});

test('shouldRefreshSocket permite el primer intento', () => {
  assert.equal(shouldRefreshSocket('UNAUTHORIZED', 0, 1000), true);
  assert.equal(shouldRefreshSocket('token', null, 1000), true);
});

test('shouldRefreshSocket respeta el throttle de 15 segundos', () => {
  const last = 100000;
  assert.equal(
    shouldRefreshSocket('UNAUTHORIZED', last, last + 1000),
    false,
  );
  assert.equal(
    shouldRefreshSocket(
      'UNAUTHORIZED',
      last,
      last + AUTH_SOCKET_RETRY_INTERVAL_MS - 1,
    ),
    false,
  );
  assert.equal(
    shouldRefreshSocket(
      'UNAUTHORIZED',
      last,
      last + AUTH_SOCKET_RETRY_INTERVAL_MS,
    ),
    true,
  );
});
