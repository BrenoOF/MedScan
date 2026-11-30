import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseInstalacoesLins, consolidarUbsLins } from '../src/data/cnesParser.js';

const csv = await readFile(new URL('../docs/CNES _ EXTRATO DAS INSTALAÇÕES FÍSICAS 2.csv', import.meta.url), 'utf8');

test('carrega somente instalações ativas de Lins e São Paulo', () => {
  const rows = parseInstalacoesLins(csv);
  assert.ok(rows.length > 0);
  assert.ok(rows.every((row) => row.municipio_nome === 'LINS' && row.uf_sigla === 'SP'));
  assert.ok(rows.every((row) => row.status_estabelecimento === 'ATIVO'));
});

test('consolida as várias instalações de cada CNES em uma UBS', () => {
  const units = consolidarUbsLins(parseInstalacoesLins(csv));
  assert.ok(units.length > 0);
  assert.ok(units.every((unit) => unit.cnes && unit.nome && unit.latitude && unit.longitude));
  assert.ok(units.some((unit) => unit.instalacoes.length > 1));
});
