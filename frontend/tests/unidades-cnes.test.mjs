import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/pages/Unidades.jsx', import.meta.url), 'utf8');

test('pacientes usam o extrato CNES sem depender da lista autenticada do backend', () => {
  assert.match(source, /if\(!administrador\)/);
  assert.match(source, /const cnesUnits=consolidarUbsLins\(\)/);
});
