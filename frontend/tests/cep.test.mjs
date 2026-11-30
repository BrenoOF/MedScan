import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarEnderecoPorCep } from '../src/api/cep.js';

test('rejeita CEP incompleto antes de consultar a API', async () => {
  await assert.rejects(() => buscarEnderecoPorCep('1234'), /CEP com 8 dígitos/);
});

test('normaliza e converte a resposta do ViaCEP', async (context) => {
  context.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url, 'https://viacep.com.br/ws/01310100/json/');
    return {
      ok: true,
      json: async () => ({
        cep: '01310-100',
        logradouro: 'Avenida Paulista',
        bairro: 'Bela Vista',
        localidade: 'São Paulo',
        uf: 'SP',
      }),
    };
  });

  assert.deepEqual(await buscarEnderecoPorCep('01310-100'), {
    cep: '01310-100',
    logradouro: 'Avenida Paulista',
    bairro: 'Bela Vista',
    cidade: 'São Paulo',
    uf: 'SP',
  });
});
