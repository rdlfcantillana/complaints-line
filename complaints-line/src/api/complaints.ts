import { api } from './client.ts';
import { unwrapEnvelope } from '../lib/apiError.ts';
import type {
  Complaint,
  ComplaintMessage,
  ComplaintType,
  MyResponseItem,
  Paginated,
} from '../types';

export interface CreateComplaintInput {
  description: string;
  typeId: string;
  locationLat?: number | null;
  locationLon?: number | null;
}

export async function createComplaint({
  description,
  typeId,
  locationLat,
  locationLon,
}: CreateComplaintInput): Promise<Complaint | null> {
  const body: {
    description: string;
    typeId: string;
    locationLat?: number;
    locationLon?: number;
  } = { description, typeId };
  if (typeof locationLat === 'number' && Number.isFinite(locationLat)) {
    body.locationLat = locationLat;
  }
  if (typeof locationLon === 'number' && Number.isFinite(locationLon)) {
    body.locationLon = locationLon;
  }

  const response = await api.post('/complaints', body);
  return unwrapEnvelope<Complaint>(response.data).data;
}

export async function getMyComplaints({
  page = 1,
  limit = 20,
}: { page?: number; limit?: number } = {}): Promise<Paginated<Complaint>> {
  const response = await api.get('/complaints/mine', { params: { page, limit } });
  const { data, meta } = unwrapEnvelope<Complaint[]>(response.data);
  return {
    items: Array.isArray(data) ? data : [],
    meta,
  };
}

export async function getMyResponses({
  page = 1,
  limit = 20,
}: { page?: number; limit?: number } = {}): Promise<Paginated<MyResponseItem>> {
  const response = await api.get('/complaints/mine/responses', {
    params: { page, limit },
  });
  const { data, meta } = unwrapEnvelope<MyResponseItem[]>(response.data);
  return {
    items: Array.isArray(data) ? data : [],
    meta,
  };
}

export async function getComplaintTypes(): Promise<ComplaintType[]> {
  const response = await api.get('/complaints/types');
  const { data } = unwrapEnvelope<ComplaintType[]>(response.data);
  return Array.isArray(data) ? data : [];
}

function complaintPath(id: string, suffix = ''): string {
  return `/complaints/${encodeURIComponent(id)}${suffix}`;
}

export async function reopenComplaint(id: string): Promise<Complaint | null> {
  const response = await api.post(complaintPath(id, '/reopen'));
  return unwrapEnvelope<Complaint>(response.data).data;
}

export function buildRatingPayload({
  rating,
  comment,
}: { rating?: unknown; comment?: unknown } = {}): {
  rating?: unknown;
  comment?: string;
} {
  const payload: { rating?: unknown; comment?: string } = { rating };
  const trimmedComment = typeof comment === 'string' ? comment.trim() : '';
  if (trimmedComment) {
    payload.comment = trimmedComment;
  }
  return payload;
}

export async function rateComplaint(
  id: string,
  {
    rating,
    comment,
  }: { rating?: number | null; comment?: string | null } = {},
): Promise<Complaint | null> {
  const response = await api.post(
    complaintPath(id, '/rating'),
    buildRatingPayload({ rating, comment }),
  );
  return unwrapEnvelope<Complaint>(response.data).data;
}

export async function getComplaintMessages(
  id: string,
): Promise<ComplaintMessage[]> {
  const response = await api.get(complaintPath(id, '/messages'));
  const { data } = unwrapEnvelope<ComplaintMessage[]>(response.data);
  return Array.isArray(data) ? data : [];
}

export async function createComplaintMessage(
  id: string,
  { body }: { body: string },
): Promise<ComplaintMessage | null> {
  const response = await api.post(complaintPath(id, '/messages'), { body });
  return unwrapEnvelope<ComplaintMessage>(response.data).data;
}
