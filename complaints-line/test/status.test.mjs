import test from 'node:test';
import assert from 'node:assert/strict';
import { getStatusPresentation } from '../src/lib/status.js';

test('PENDIENTE se presenta como Pendiente', () => {
  const result = getStatusPresentation('PENDIENTE');
  assert.equal(result.label, 'Pendiente');
  assert.ok(result.color);
  assert.ok(result.backgroundColor);
});

test('EN_PROCESO se presenta como En proceso', () => {
  const result = getStatusPresentation('EN_PROCESO');
  assert.equal(result.label, 'En proceso');
  assert.ok(result.color);
  assert.ok(result.backgroundColor);
});

test('REALIZADO se presenta como Realizado', () => {
  const result = getStatusPresentation('REALIZADO');
  assert.equal(result.label, 'Realizado');
  assert.ok(result.color);
  assert.ok(result.backgroundColor);
});

test('null se presenta como Sin estado', () => {
  const result = getStatusPresentation(null);
  assert.equal(result.label, 'Sin estado');
  assert.ok(result.color);
  assert.ok(result.backgroundColor);
});

test('estado desconocido se presenta como Sin estado', () => {
  const result = getStatusPresentation('OTRO');
  assert.equal(result.label, 'Sin estado');
  assert.ok(result.color);
  assert.ok(result.backgroundColor);
});
