import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCoordinates,
  formatDate,
  fullName,
} from '../src/lib/format.js';

test('formatCoordinates devuelve null si falta una coordenada', () => {
  assert.equal(formatCoordinates(1.23456, null), null);
});

test('formatCoordinates devuelve 0, 0 para ceros', () => {
  assert.equal(formatCoordinates(0, 0), '0, 0');
});

test('formatCoordinates devuelve null con valores no numéricos', () => {
  assert.equal(formatCoordinates('1.23', 4), null);
  assert.equal(formatCoordinates(NaN, 4), null);
  assert.equal(formatCoordinates(undefined, undefined), null);
});

test('formatDate devuelve cadena vacía para fecha inválida', () => {
  assert.equal(formatDate('no-es-fecha'), '');
});

test('formatDate formatea ISO como DD/MM/YYYY HH:mm', () => {
  assert.match(
    formatDate('2026-01-02T15:04:05.000Z'),
    /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/
  );
});

test('fullName une nombre y apellido con trim', () => {
  assert.equal(fullName({ name: 'Ana', lastname: 'Pérez' }), 'Ana Pérez');
  assert.equal(fullName({ name: ' Ana ', lastname: ' Pérez ' }), 'Ana Pérez');
});
