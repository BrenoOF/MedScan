import { get, post, optionalPath } from './http.js';

export const pacientesApi = {
  perfil: () => get('/paciente/pacientePerfil'),
  cadastro: (dados) => post('/paciente/pacienteCadastro', dados),
  atualizar: (dados) => post(optionalPath(import.meta.env.VITE_PACIENTE_ATUALIZAR_PATH, 'A edição do perfil'), dados),
};



