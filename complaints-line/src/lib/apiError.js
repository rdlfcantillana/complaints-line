const FALLBACK_MESSAGES = {
  400: 'Revisa los datos ingresados.',
  401: 'Credenciales incorrectas o sesión expirada.',
  403: 'No tienes permiso para realizar esta acción.',
  404: 'No encontramos la información solicitada.',
  409: 'La operación entra en conflicto con datos existentes.',
  429: 'Demasiados intentos. Espera unos minutos.',
};

const FALLBACK_CODES = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'TOO_MANY_REQUESTS',
};

const DEFAULT_MESSAGE = 'Ocurrió un error inesperado.';
const SERVER_MESSAGE = 'Ocurrió un error en el servidor. Intenta más tarde.';

function fallbackMessage(status) {
  if (status >= 500) return SERVER_MESSAGE;
  return FALLBACK_MESSAGES[status] || DEFAULT_MESSAGE;
}

function fallbackCode(status) {
  if (status >= 500) return 'SERVER_ERROR';
  return FALLBACK_CODES[status] || 'UNKNOWN';
}

function normalizeFields(fields) {
  if (!Array.isArray(fields)) return [];
  return fields
    .filter((item) => item && typeof item === 'object')
    .map((item) => ({
      field: item.field,
      message: item.message,
      code: item.code,
    }));
}

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN', fields = [] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.message = message;
    this.status = status;
    this.code = code;
    this.fields = Array.isArray(fields) ? fields : [];
  }
}

export function normalizeApiError(error) {
  if (error instanceof ApiError) return error;

  if (!error || !error.response) {
    if (error && error.code === 'ECONNABORTED') {
      return new ApiError('La conexión tardó demasiado. Intenta de nuevo.', {
        status: 0,
        code: 'TIMEOUT',
      });
    }

    return new ApiError('Sin conexión. Revisa tu internet e intenta de nuevo.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  const response = error.response;
  const status = typeof response.status === 'number' ? response.status : 0;
  const body = response.data;
  const isEnvelope = body && typeof body === 'object' && body.success === false;

  if (isEnvelope) {
    const detail = body.error && typeof body.error === 'object' ? body.error : {};
    const message =
      typeof body.message === 'string' && body.message.trim()
        ? body.message
        : fallbackMessage(status);
    const code =
      typeof detail.code === 'string' && detail.code ? detail.code : fallbackCode(status);

    return new ApiError(message, {
      status,
      code,
      fields: normalizeFields(detail.fields),
    });
  }

  return new ApiError(fallbackMessage(status), {
    status,
    code: fallbackCode(status),
    fields: [],
  });
}

export function unwrapEnvelope(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { data: null, meta: null };
  }

  return {
    data: payload.data ?? null,
    meta: payload.meta ?? null,
  };
}

export function toFieldErrors(fields) {
  const map = {};
  if (!Array.isArray(fields)) return map;

  for (const item of fields) {
    if (!item || typeof item !== 'object') continue;
    if (typeof item.field !== 'string' || !item.field) continue;
    map[item.field] = item.message;
  }

  return map;
}
