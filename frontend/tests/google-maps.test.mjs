import test from 'node:test';
import assert from 'node:assert/strict';
import { distanceKm, unitAddress } from '../src/api/googleMaps.js';

test('monta o endereço completo da UBS para geocodificação', () => {
  assert.equal(unitAddress({
    endereco: {
      logradouro: 'Rua da Saúde', numero: '10', bairro: 'Centro',
      cidade: 'São Paulo', uf: 'SP', cep: '01001-000',
    },
  }), 'Rua da Saúde, 10, Centro, São Paulo, SP, 01001-000, Brasil');
});

test('calcula distância geográfica aproximada', () => {
  const distance = distanceKm(
    { latitude: -23.5505, longitude: -46.6333 },
    { latitude: -23.5614, longitude: -46.6559 },
  );
  assert.ok(distance > 2 && distance < 3);
});
