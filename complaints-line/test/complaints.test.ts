import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRatingPayload } from '../src/api/complaints.ts';

test('buildRatingPayload omite comment vacío o solo espacios', () => {
  assert.deepEqual(buildRatingPayload({ rating: 4 }), { rating: 4 });
  assert.deepEqual(buildRatingPayload({ rating: 4, comment: '' }), { rating: 4 });
  assert.deepEqual(buildRatingPayload({ rating: 4, comment: '   ' }), {
    rating: 4,
  });
});

test('buildRatingPayload incluye comment con trim cuando existe', () => {
  assert.deepEqual(buildRatingPayload({ rating: 5, comment: '  Excelente  ' }), {
    rating: 5,
    comment: 'Excelente',
  });
});
