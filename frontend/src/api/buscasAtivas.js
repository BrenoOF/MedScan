import { post } from './http.js';

export const buscasAtivasApi = {
  listar: () => post('/buscaAtiva/buscaAtivaList', {}),
  criar: (descricao) => post('/buscaAtiva/buscaAtivaNew', { descricao }),
  excluir: (id) => post('/buscaAtiva/buscaAtivaDelete', { id }),
};
