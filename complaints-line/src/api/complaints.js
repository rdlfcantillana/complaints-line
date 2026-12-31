import { api } from './client.js';
import { unwrapEnvelope } from '../lib/apiError.js';

export async function createComplaint({ description, typeId, locationLat, locationLon }) {
  const body = { description, typeId };
  if (typeof locationLat === 'number' && Number.isFinite(locationLat)) {
    body.locationLat = locationLat;
  }
  if (typeof locationLon === 'number' && Number.isFinite(locationLon)) {
    body.locationLon = locationLon;
  }

  const response = await api.post('/complaints', body);
  return unwrapEnvelope(response.data).data;
}

export async function getMyComplaints({ page = 1, limit = 20 } = {}) {
  const response = await api.get('/complaints/mine', { params: { page, limit } });
  const { data, meta } = unwrapEnvelope(response.data);
  return {
    items: Array.isArray(data) ? data : [],
    meta,
  };
}

export async function getMyResponses({ page = 1, limit = 20 } = {}) {
  const response = await api.get('/complaints/mine/responses', { params: { page, limit } });
  const { data, meta } = unwrapEnvelope(response.data);
  return {
    items: Array.isArray(data) ? data : [],
    meta,
  };
}

export async function getComplaintTypes() {
  const response = await api.get('/complaints/types');
  const { data } = unwrapEnvelope(response.data);
  return Array.isArray(data) ? data : [];
}

function complaintPath(id, suffix = '') {
  return `/complaints/${encodeURIComponent(id)}${suffix}`;
}

export async function reopenComplaint(id) {
  const response = await api.post(complaintPath(id, '/reopen'));
  return unwrapEnvelope(response.data).data;
}

export function buildRatingPayload({ rating, comment } = {}) {
  const payload = { rating };
  const trimmedComment = typeof comment === 'string' ? comment.trim() : '';
  if (trimmedComment) {
    payload.comment = trimmedComment;
  }
  return payload;
}

export async function rateComplaint(id, { rating, comment } = {}) {
  const response = await api.post(
    complaintPath(id, '/rating'),
    buildRatingPayload({ rating, comment }),
  );
  return unwrapEnvelope(response.data).data;
}

export async function getComplaintMessages(id) {
  const response = await api.get(complaintPath(id, '/messages'));
  const { data } = unwrapEnvelope(response.data);
  return Array.isArray(data) ? data : [];
}

export async function createComplaintMessage(id, { body } = {}) {
  const response = await api.post(complaintPath(id, '/messages'), { body });
  return unwrapEnvelope(response.data).data;
}
