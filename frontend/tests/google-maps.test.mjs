import test from 'node:test';
import assert from 'node:assert/strict';
import { distanceKm } from '../src/api/googleMaps.js';

test('calcula distância geográfica aproximada', () => {
  const distance = distanceKm(
    { latitude: -23.5505, longitude: -46.6333 },
    { latitude: -23.5614, longitude: -46.6559 },
  );
  assert.ok(distance > 2 && distance < 3);
});
