import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cancelReasonLabel,
  getStatusPresentation,
} from '../src/lib/status.ts';
import { colors } from '../src/theme.ts';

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

test('ANULADA se presenta como Anulada con tono neutro', () => {
  const result = getStatusPresentation('ANULADA');
  assert.equal(result.label, 'Anulada');
  assert.equal(result.color, colors.textSecondary);
  assert.equal(result.backgroundColor, colors.disabled);
});

test('cancelReasonLabel traduce los 5 motivos', () => {
  assert.equal(cancelReasonLabel('DUPLICADA'), 'Duplicada');
  assert.equal(cancelReasonLabel('NO_PROCEDE'), 'No procede');
  assert.equal(cancelReasonLabel('FUERA_DE_ALCANCE'), 'Fuera de alcance');
  assert.equal(
    cancelReasonLabel('RETIRADA_POR_CIUDADANO'),
    'Retirada por el ciudadano',
  );
  assert.equal(cancelReasonLabel('OTRO'), 'Otro');
});

test('cancelReasonLabel cae a Otro con motivo desconocido o nulo', () => {
  assert.equal(cancelReasonLabel('DESCONOCIDO'), 'Otro');
  assert.equal(cancelReasonLabel(null), 'Otro');
  assert.equal(cancelReasonLabel(undefined), 'Otro');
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
