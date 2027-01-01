import type { ApiFieldError, PaginatedMeta, RawApiError } from '../types';

const FALLBACK_MESSAGES: Record<number, string> = {
  400: 'Revisa los datos ingresados.',
  401: 'Credenciales incorrectas o sesión expirada.',
  403: 'No tienes permiso para realizar esta acción.',
  404: 'No encontramos la información solicitada.',
  409: 'La operación entra en conflicto con datos existentes.',
  429: 'Demasiados intentos. Espera unos minutos.',
};

const FALLBACK_CODES: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'TOO_MANY_REQUESTS',
};

const DEFAULT_MESSAGE = 'Ocurrió un error inesperado.';
const SERVER_MESSAGE = 'Ocurrió un error en el servidor. Intenta más tarde.';

function fallbackMessage(status: number): string {
  if (status >= 500) return SERVER_MESSAGE;
  return FALLBACK_MESSAGES[status] || DEFAULT_MESSAGE;
}

function fallbackCode(status: number): string {
  if (status >= 500) return 'SERVER_ERROR';
  return FALLBACK_CODES[status] || 'UNKNOWN';
}

function normalizeFields(fields: unknown): ApiFieldError[] {
  if (!Array.isArray(fields)) return [];
  return fields
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object',
    )
    .map((item) => ({
      field: String(item.field ?? ''),
      message: String(item.message ?? ''),
      code: typeof item.code === 'string' ? item.code : undefined,
    }));
}

export interface ApiErrorOptions {
  status?: number;
  code?: string;
  fields?: ApiFieldError[];
}

export class ApiError extends Error {
  status: number;
  code: string;
  fields: ApiFieldError[];

  constructor(
    message: string,
    { status = 0, code = 'UNKNOWN', fields = [] }: ApiErrorOptions = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.message = message;
    this.status = status;
    this.code = code;
    this.fields = Array.isArray(fields) ? fields : [];
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  const raw = (error && typeof error === 'object' ? error : {}) as RawApiError;

  if (!raw.response) {
    if (raw.code === 'ECONNABORTED') {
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

  const response = raw.response;
  const status = typeof response.status === 'number' ? response.status : 0;
  const body = response.data as Record<string, unknown> | null | undefined;
  const isEnvelope = body && typeof body === 'object' && body.success === false;

  if (isEnvelope && body) {
    const detail =
      body.error && typeof body.error === 'object'
        ? (body.error as Record<string, unknown>)
        : {};
    const message =
      typeof body.message === 'string' && body.message.trim()
        ? body.message
        : fallbackMessage(status);
    const code =
      typeof detail.code === 'string' && detail.code
        ? detail.code
        : fallbackCode(status);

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

export function unwrapEnvelope<T = unknown>(
  payload: unknown,
): { data: T | null; meta: PaginatedMeta | null } {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { data: null, meta: null };
  }

  const envelope = payload as {
    data?: T | null;
    meta?: PaginatedMeta | null;
  };

  return {
    data: envelope.data ?? null,
    meta: envelope.meta ?? null,
  };
}

export function toFieldErrors(fields: unknown): Record<string, string> {
  const map: Record<string, string> = {};
  if (!Array.isArray(fields)) return map;

  for (const item of fields) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as { field?: unknown; message?: unknown };
    if (typeof entry.field !== 'string' || !entry.field) continue;
    map[entry.field] = String(entry.message ?? '');
  }

  return map;
}
