import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const apiSource = await readFile(new URL('../src/api/pacientes.js', import.meta.url), 'utf8');
const cadastroSource = await readFile(new URL('../src/pages/CadastroPaciente.jsx', import.meta.url), 'utf8');
const perfilSource = await readFile(new URL('../src/pages/Perfil.jsx', import.meta.url), 'utf8');
const usuariosSource = await readFile(new URL('../src/api/usuarios.js', import.meta.url), 'utf8');

test('usa somente o endpoint oficial de cadastro do paciente', () => {
  assert.match(apiSource, /post\('\/paciente\/pacienteCadastro', dados\)/);
  assert.doesNotMatch(apiSource + usuariosSource, /pacienteCadastroCompleto/);
});

test('envia no cadastro os dados das três etapas', () => {
  for (const campo of [
    'nome', 'email', 'telefone', 'senha',
    'cpf', 'dataNascimento', 'genero',
    'logradouro', 'numero', 'bairro', 'cidade', 'uf', 'cep', 'complemento',
  ]) {
    assert.match(cadastroSource, new RegExp(`${campo}: form\\.${campo}`));
  }
});

test('não consulta nem completa perfil durante o cadastro público', () => {
  assert.doesNotMatch(cadastroSource, /pacientesApi\.perfil/);
  assert.doesNotMatch(perfilSource, /pacientesApi\.cadastro/);
  assert.match(perfilSource, /if \(!paciente\?\.id\)/);
});

test('limita gênero aos valores do enum de paciente', () => {
  assert.match(cadastroSource, /option value="Masculino"/);
  assert.match(cadastroSource, /option value="Feminino"/);
  assert.match(cadastroSource, /option value="Outro"/);
  assert.doesNotMatch(cadastroSource, /field\('Gênero', 'genero'\)/);
});
