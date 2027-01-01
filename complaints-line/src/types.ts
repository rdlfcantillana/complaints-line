// Contrato de datos que consume la app desde la API de Línea de Quejas.
// Mantener sincronizado con backend/src/modules/*/*.types.ts.

export type Role = 'ADMIN' | 'SUPPORT' | 'SE' | 'CIUDADANO';

export type ComplaintStatus =
  | 'PENDIENTE'
  | 'EN_PROCESO'
  | 'REALIZADO'
  | 'ANULADA';

export type Priority = 'BAJA' | 'MEDIA' | 'ALTA';

export type CancelReason =
  | 'DUPLICADA'
  | 'NO_PROCEDE'
  | 'FUERA_DE_ALCANCE'
  | 'RETIRADA_POR_CIUDADANO'
  | 'OTRO';

export interface UserRef {
  id: string;
  name: string;
  lastname: string;
}

export interface User {
  id: string;
  name: string;
  lastname: string;
  ci?: string;
  email: string;
  role: Role;
  mustChangePassword?: boolean;
}

export type AuthUser = User;

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface AuthPayload {
  accessToken?: string;
  refreshToken?: string;
  user?: User | null;
}

export interface SessionUpdate {
  accessToken?: string | null;
  refreshToken?: string | null;
  user?: User | null;
}

export interface ComplaintType {
  id: string;
  name: string;
  active?: boolean;
}

export interface Complaint {
  id: string;
  description: string;
  status: ComplaintStatus;
  type: { id: string; name: string } | null;
  createdBy?: UserRef;
  assignedTo?: UserRef | null;
  locationLat: number | null;
  locationLon: number | null;
  createdAt: string;
  updatedAt?: string;
  priority?: Priority;
  dueAt?: string | null;
  duplicateOfId?: string | null;
  rating: number | null;
  ratingComment: string | null;
  ratedAt?: string | null;
  resolvedAt?: string | null;
  cancelledAt?: string | null;
  cancelReason: CancelReason | null;
  cancelNote: string | null;
  reopenedCount?: number;
  responsesCount?: number;
}

export type ComplaintListItem = Complaint;

export interface ComplaintResponseItem {
  id: string;
  response: string;
  createdAt: string;
  createdBy: UserRef;
}

export interface ComplaintDetail extends Complaint {
  duplicateOf?: { id: string; description: string } | null;
  responses?: ComplaintResponseItem[];
}

export interface ComplaintMessage {
  id: string;
  body: string;
  author?: UserRef;
  createdAt: string;
}

export interface MyResponseItem {
  id: string;
  response: string;
  createdAt: string;
  createdBy: UserRef;
  complaint: {
    id: string;
    description: string;
    status: ComplaintStatus;
    type: { id: string; name: string } | null;
  };
}

export interface NotificationItem {
  id: string;
  message: string;
  read: boolean;
  complaintId: string | null;
  createdAt: string;
}

export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginatedMeta | null;
}

export interface Paginated<T> {
  items: T[];
  meta: PaginatedMeta | null;
}

export interface ApiFieldError {
  field: string;
  message: string;
  code?: string;
}

export interface ApiErrorDetail {
  code?: string;
  fields?: ApiFieldError[];
}

export interface ApiErrorEnvelope {
  success: false;
  message?: string;
  error?: ApiErrorDetail;
}

export interface RequestConfigExtras {
  _skipAuth?: boolean;
  _retried?: boolean;
}

export interface RawApiError {
  code?: string;
  message?: string;
  response?: {
    status?: number;
    data?: unknown;
  };
  config?: RequestConfigExtras;
}
