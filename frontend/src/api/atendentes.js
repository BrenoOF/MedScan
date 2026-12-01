import { post } from './http.js';

export const atendentesApi = {
  criar: (usuarioId, unidadeSaudeId) => post('/atendente/atendenteNew', { usuarioId, unidadeSaudeId }),
  cadastrar: (dados) => post('/atendente/atendenteCadastro', dados),
};
