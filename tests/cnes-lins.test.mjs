import test from 'node:test';
import assert from 'node:assert/strict';
import { parseInstalacoesLins, consolidarUbsLins } from '../src/data/cnesLins.js';

const csv = `"dt_comp","uf_sigla","municipio_codigo","municipio_nome",cnes,"nome_fantasia","tipo_estabelecimento","tipo_novo_estabelecimento","natureza_juridica_tipo","natureza_juridica",gestao,"convenio_sus","instalacao_codigo","instalacao_nome","instalacao_tipo","qt_instalacao","qt_instalacao_leitos","status_estabelecimento",location
"2026/10",SP,352710,LINS,3138038,"UBS TESTE","02 CENTRO DE SAUDE/UNIDADE BASICA","001 UNIDADE BASICA DE SAUDE","PÚBLICO","1244 MUNICIPIO",MUNICIPAL,SIM,29,"29 SALA DE CURATIVO",AMBULATORIO,1,0,ATIVO,"POINT (-49.7521966 -21.657815)"
"2026/10",SP,352710,LINS,3138038,"UBS TESTE","02 CENTRO DE SAUDE/UNIDADE BASICA","001 UNIDADE BASICA DE SAUDE","PÚBLICO","1244 MUNICIPIO",MUNICIPAL,SIM,23,"23 ODONTOLOGIA",AMBULATORIO,1,0,ATIVO,"POINT (-49.7521966 -21.657815)"
"2026/10",SP,352710,LINS,9999999,"UBS OUTRA","02 CENTRO DE SAUDE/UNIDADE BASICA","001 UNIDADE BASICA DE SAUDE","PÚBLICO","1244 MUNICIPIO",MUNICIPAL,SIM,29,"29 SALA",AMBULATORIO,1,0,INATIVO,"POINT (-49.7 -21.6)"`;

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
