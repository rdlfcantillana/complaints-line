import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ApiError,
  normalizeApiError,
  unwrapEnvelope,
  toFieldErrors,
} from '../src/lib/apiError.ts';

test('error sin response es NETWORK_ERROR con status 0', () => {
  const err = normalizeApiError(new Error('Network Error'));
  assert.ok(err instanceof ApiError);
  assert.equal(err.code, 'NETWORK_ERROR');
  assert.equal(err.status, 0);
  assert.equal(err.message, 'Sin conexión. Revisa tu internet e intenta de nuevo.');
  assert.deepEqual(err.fields, []);
});

test('ECONNABORTED sin response es TIMEOUT', () => {
  const err = normalizeApiError({ code: 'ECONNABORTED' });
  assert.ok(err instanceof ApiError);
  assert.equal(err.code, 'TIMEOUT');
  assert.equal(err.message, 'La conexión tardó demasiado. Intenta de nuevo.');
});

test('envelope 422 conserva message, code y fields', () => {
  const raw = {
    response: {
      status: 422,
      data: {
        success: false,
        message: 'Datos inválidos',
        error: {
          code: 'VALIDATION_ERROR',
          fields: [{ field: 'email', message: 'Correo inválido', code: 'isEmail' }],
        },
      },
    },
  };
  const err = normalizeApiError(raw);
  assert.equal(err.status, 422);
  assert.equal(err.message, 'Datos inválidos');
  assert.equal(err.code, 'VALIDATION_ERROR');
  assert.deepEqual(err.fields, [
    { field: 'email', message: 'Correo inválido', code: 'isEmail' },
  ]);
});

test('envelope 409 con mensaje de cuenta desactivada', () => {
  const err = normalizeApiError({
    response: {
      status: 409,
      data: {
        success: false,
        message: 'Tu cuenta está desactivada.',
        error: { code: 'ACCOUNT_DISABLED' },
      },
    },
  });
  assert.equal(err.status, 409);
  assert.equal(err.message, 'Tu cuenta está desactivada.');
  assert.equal(err.code, 'ACCOUNT_DISABLED');
  assert.deepEqual(err.fields, []);
});

test('500 con HTML sin envelope usa mensaje genérico de servidor', () => {
  const err = normalizeApiError({
    response: { status: 500, data: '<html>Internal Server Error</html>' },
  });
  assert.equal(err.status, 500);
  assert.equal(err.code, 'SERVER_ERROR');
  assert.equal(err.message, 'Ocurrió un error en el servidor. Intenta más tarde.');
  assert.deepEqual(err.fields, []);
});

test('401 sin envelope usa mensaje de credenciales', () => {
  const err = normalizeApiError({ response: { status: 401, data: {} } });
  assert.equal(err.status, 401);
  assert.equal(err.message, 'Credenciales incorrectas o sesión expirada.');
});

test('unwrapEnvelope extrae data y meta', () => {
  const out = unwrapEnvelope<{ a: number }>({
    success: true,
    message: 'ok',
    data: { a: 1 },
    meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
  });
  assert.equal(out.data?.a, 1);
  assert.equal(out.meta?.total, 1);
});

test('unwrapEnvelope con null devuelve data y meta null', () => {
  assert.deepEqual(unwrapEnvelope(null), { data: null, meta: null });
});

test('toFieldErrors arma mapa field -> message', () => {
  const out = toFieldErrors([
    { field: 'email', message: 'Correo inválido' },
    { field: 'ci', message: 'Cédula inválida' },
  ]);
  assert.deepEqual(out, { email: 'Correo inválido', ci: 'Cédula inválida' });
  assert.deepEqual(toFieldErrors(undefined), {});
});

test('ApiError ya normalizado se devuelve tal cual', () => {
  const original = new ApiError('Falla', { status: 403, code: 'FORBIDDEN' });
  assert.equal(normalizeApiError(original), original);
});
