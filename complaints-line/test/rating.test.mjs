import test from 'node:test';
import assert from 'node:assert/strict';
import { ratingStarLabel } from '../src/lib/rating.js';

test('ratingStarLabel genera la etiqueta accesible por estrella', () => {
  assert.equal(ratingStarLabel(1), 'Calificar con 1 estrellas');
  assert.equal(ratingStarLabel(3), 'Calificar con 3 estrellas');
  assert.equal(ratingStarLabel(5), 'Calificar con 5 estrellas');
});
