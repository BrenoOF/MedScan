import { get, post } from './http.js';

export const agendamentosApi = {
  criar: (dados) => post('/agendamento/agendamentoNew', dados),
  meus: () => get('/agendamento/agendamentoPacienteList'),
  porUnidade: (filtros = {}) => post('/agendamento/porUnidade', filtros),
  atualizarStatus: (id, status) => post('/agendamento/alterarStatus', { id, status }),
};



