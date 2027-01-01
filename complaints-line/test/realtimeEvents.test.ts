import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyRealtimeEvent } from '../src/lib/realtimeEvents.ts';

test('complaint.created clasifica como complaints', () => {
  assert.equal(classifyRealtimeEvent('complaint.created'), 'complaints');
});

test('complaint.updated clasifica como complaints', () => {
  assert.equal(classifyRealtimeEvent('complaint.updated'), 'complaints');
});

test('complaint.response.created clasifica como responses', () => {
  assert.equal(classifyRealtimeEvent('complaint.response.created'), 'responses');
});

test('complaint-type.changed clasifica como types', () => {
  assert.equal(classifyRealtimeEvent('complaint-type.changed'), 'types');
});

test('notification.created clasifica como notifications', () => {
  assert.equal(classifyRealtimeEvent('notification.created'), 'notifications');
});

test('complaint.message.created clasifica como none en la app', () => {
  assert.equal(classifyRealtimeEvent('complaint.message.created'), 'none');
});

test('evento desconocido o vacío clasifica como none', () => {
  assert.equal(classifyRealtimeEvent('evento.desconocido'), 'none');
  assert.equal(classifyRealtimeEvent(''), 'none');
  assert.equal(classifyRealtimeEvent(null), 'none');
});
