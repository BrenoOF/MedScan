import { get, post } from './http.js';

export const pacientesApi = {
  perfil: () => get('/paciente/pacientePerfil'),
  cadastro: (dados) => post('/paciente/pacienteCadastro', dados),
  atualizar: (dados) => post('/paciente/pacientePerfilAtualizar', dados),
};



